'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Calendar } from '@/components/ui/calendar';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { 
  Calendar as CalendarIcon, 
  Plus, 
  Clock, 
  FileText, 
  ChevronLeft, 
  ChevronRight,
  Edit2,
  Trash2,
  Tag,
  AlertCircle,
} from 'lucide-react';
import { toast } from 'sonner';
import { WorkLogEntry } from '@/types';

export default function WorkLogPage() {
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());
  const [workLogs, setWorkLogs] = useState<WorkLogEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingLog, setEditingLog] = useState<WorkLogEntry | null>(null);
  
  // Form state
  const [logTitle, setLogTitle] = useState('');
  const [logDescription, setLogDescription] = useState('');
  const [logHours, setLogHours] = useState('');
  const [logProject, setLogProject] = useState('');
  const [logTags, setLogTags] = useState('');

  const [currentMonth, setCurrentMonth] = useState(new Date());

  // Fetch work logs on mount
  useEffect(() => {
    const fetchWorkLogs = async () => {
      try {
        const res = await fetch('/api/me/worklogs');
        if (!res.ok) {
          if (res.status === 401) {
            window.location.href = '/login';
            return;
          }
          throw new Error('Failed to fetch work logs');
        }
        const data = await res.json();
        setWorkLogs(data.workLogs || []);
      } catch (err) {
        toast.error('Failed to load work logs');
      } finally {
        setLoading(false);
      }
    };

    fetchWorkLogs();
  }, []);

  const formatDateKey = (date: Date) => {
    return date.toISOString().split('T')[0];
  };

  const getLogsForDate = (date: Date) => {
    const dateKey = formatDateKey(date);
    return workLogs.filter(log => log.date === dateKey);
  };

  const selectedDateLogs = selectedDate ? getLogsForDate(selectedDate) : [];

  const getTotalHoursForDate = (date: Date) => {
    const logs = getLogsForDate(date);
    return logs.reduce((sum, log) => sum + log.hoursWorked, 0);
  };

  const handleAddLog = () => {
    setEditingLog(null);
    setLogTitle('');
    setLogDescription('');
    setLogHours('');
    setLogProject('');
    setLogTags('');
    setDialogOpen(true);
  };

  const handleEditLog = (log: WorkLogEntry) => {
    setEditingLog(log);
    setLogTitle(log.title);
    setLogDescription(log.description);
    setLogHours(log.hoursWorked.toString());
    setLogProject(log.projectName || '');
    setLogTags(log.tags?.join(', ') || '');
    setDialogOpen(true);
  };

  const handleDeleteLog = async (logId: string) => {
    try {
      const response = await fetch(`/api/me/worklogs?id=${logId}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to delete work log');
      }

      setWorkLogs(workLogs.filter(log => log.id !== logId));
      toast.success('Work log deleted');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to delete work log');
    }
  };

  const handleSaveLog = async () => {
    if (!logTitle || !logDescription || !logHours || !selectedDate) {
      toast.error('Please fill in all required fields');
      return;
    }

    const hours = parseFloat(logHours);
    if (isNaN(hours) || hours <= 0 || hours > 24) {
      toast.error('Please enter valid hours (1-24)');
      return;
    }

    const tags = logTags.split(',').map(t => t.trim()).filter(t => t);

    try {
      if (editingLog) {
        // Update existing log
        const response = await fetch('/api/me/worklogs', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            id: editingLog.id,
            title: logTitle,
            description: logDescription,
            hoursWorked: hours,
            projectName: logProject || null,
            tags: tags.length > 0 ? tags : [],
          }),
        });

        if (!response.ok) {
          const error = await response.json();
          throw new Error(error.error || 'Failed to update work log');
        }

        const data = await response.json();
        setWorkLogs(workLogs.map(log => 
          log.id === editingLog.id ? data.workLog : log
        ));
        toast.success('Work log updated');
      } else {
        // Add new log
        const response = await fetch('/api/me/worklogs', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            date: formatDateKey(selectedDate),
            title: logTitle,
            description: logDescription,
            hoursWorked: hours,
            projectName: logProject || null,
            tags: tags.length > 0 ? tags : [],
          }),
        });

        if (!response.ok) {
          const error = await response.json();
          throw new Error(error.error || 'Failed to add work log');
        }

        const data = await response.json();
        setWorkLogs([data.workLog, ...workLogs]);
        toast.success('Work log added');
      }

      setDialogOpen(false);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to save work log');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  // Get dates with logs for the calendar
  const datesWithLogs = new Set(workLogs.map(log => log.date));

  // Monthly summary
  const currentMonthLogs = workLogs.filter(log => {
    const logDate = new Date(log.date);
    return logDate.getMonth() === currentMonth.getMonth() && 
           logDate.getFullYear() === currentMonth.getFullYear();
  });
  const monthlyHours = currentMonthLogs.reduce((sum, log) => sum + log.hoursWorked, 0);
  const monthlyEntries = currentMonthLogs.length;

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Work Log</h1>
          <p className="text-muted-foreground mt-1">
            Track your daily activities and generate monthly reports
          </p>
        </div>
      </div>

      {/* Monthly Summary */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card className="card-hover">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <CalendarIcon className="h-4 w-4 text-indigo-500" />
              {currentMonth.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{monthlyEntries}</div>
            <p className="text-xs text-muted-foreground mt-1">Total Entries</p>
          </CardContent>
        </Card>

        <Card className="card-hover">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Clock className="h-4 w-4 text-indigo-500" />
              Hours Logged
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{monthlyHours}h</div>
            <p className="text-xs text-muted-foreground mt-1">This month</p>
          </CardContent>
        </Card>

        <Card className="card-hover">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <FileText className="h-4 w-4 text-indigo-500" />
              Average per Day
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">
              {monthlyEntries > 0 ? (monthlyHours / monthlyEntries).toFixed(1) : 0}h
            </div>
            <p className="text-xs text-muted-foreground mt-1">Per entry</p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <div className="grid gap-6 lg:grid-cols-[380px_1fr]">
        {/* Calendar */}
        <Card className="card-hover">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg">Calendar</CardTitle>
              <div className="flex items-center gap-1">
                <Button 
                  variant="ghost" 
                  size="icon"
                  onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1))}
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <Button 
                  variant="ghost" 
                  size="icon"
                  onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1))}
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
            <CardDescription>
              Click on a date to view or add work logs
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Calendar
              mode="single"
              selected={selectedDate}
              onSelect={setSelectedDate}
              month={currentMonth}
              onMonthChange={setCurrentMonth}
              className="rounded-md"
              modifiers={{
                hasLogs: (date) => datesWithLogs.has(formatDateKey(date)),
              }}
              modifiersStyles={{
                hasLogs: {
                  fontWeight: 'bold',
                  backgroundColor: 'oklch(0.929 0.052 279.604)',
                  color: 'oklch(0.457 0.24 277.023)',
                },
              }}
            />
            
            <Separator className="my-4" />
            
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm">
                <div className="h-3 w-3 rounded-full bg-indigo-200" />
                <span className="text-muted-foreground">Days with entries</span>
              </div>
              {selectedDate && (
                <div className="p-3 rounded-lg bg-accent">
                  <p className="text-sm font-medium">
                    {selectedDate.toLocaleDateString('en-US', { 
                      weekday: 'long',
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                    })}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {selectedDateLogs.length} entries · {getTotalHoursForDate(selectedDate)}h logged
                  </p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Work Logs for Selected Date */}
        <Card className="card-hover">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-lg flex items-center gap-2">
                <FileText className="h-5 w-5 text-indigo-500" />
                Work Entries
              </CardTitle>
              <CardDescription>
                {selectedDate 
                  ? `Entries for ${selectedDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`
                  : 'Select a date to view entries'
                }
              </CardDescription>
            </div>
            <Button onClick={handleAddLog} className="gap-2" disabled={!selectedDate}>
              <Plus className="h-4 w-4" />
              Add Entry
            </Button>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-[500px]">
              {!selectedDate ? (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <CalendarIcon className="h-12 w-12 text-muted-foreground mb-4" />
                  <p className="text-muted-foreground">Select a date from the calendar</p>
                </div>
              ) : selectedDateLogs.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <FileText className="h-12 w-12 text-muted-foreground mb-4" />
                  <p className="text-muted-foreground mb-4">No entries for this date</p>
                  <Button onClick={handleAddLog} variant="outline" className="gap-2">
                    <Plus className="h-4 w-4" />
                    Add your first entry
                  </Button>
                </div>
              ) : (
                <div className="space-y-4 pr-4">
                  {selectedDateLogs.map((log) => (
                    <div
                      key={log.id}
                      className="group p-4 rounded-lg border bg-card transition-colors hover:bg-accent"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <h3 className="font-semibold">{log.title}</h3>
                            <Badge variant="secondary" className="shrink-0">
                              <Clock className="h-3 w-3 mr-1" />
                              {log.hoursWorked}h
                            </Badge>
                          </div>
                          <p className="text-sm text-muted-foreground mt-1">
                            {log.description}
                          </p>
                          {log.projectName && (
                            <p className="text-xs text-muted-foreground mt-2">
                              Project: <span className="font-medium">{log.projectName}</span>
                            </p>
                          )}
                          {log.tags && log.tags.length > 0 && (
                            <div className="flex items-center gap-1 mt-2">
                              <Tag className="h-3 w-3 text-muted-foreground" />
                              <div className="flex flex-wrap gap-1">
                                {log.tags.map((tag, index) => (
                                  <Badge key={index} variant="outline" className="text-xs">
                                    {tag}
                                  </Badge>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8"
                            onClick={() => handleEditLog(log)}
                          >
                            <Edit2 className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-destructive hover:text-destructive"
                            onClick={() => handleDeleteLog(log.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </ScrollArea>
          </CardContent>
        </Card>
      </div>

      {/* Add/Edit Log Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingLog ? 'Edit Work Log' : 'Add Work Log'}</DialogTitle>
            <DialogDescription>
              {selectedDate && (
                <>
                  For {selectedDate.toLocaleDateString('en-US', { 
                    weekday: 'long',
                    month: 'long',
                    day: 'numeric',
                    year: 'numeric',
                  })}
                </>
              )}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Title *</Label>
              <Input
                placeholder="What did you work on?"
                value={logTitle}
                onChange={(e) => setLogTitle(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label>Description *</Label>
              <textarea
                className="w-full min-h-[100px] rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                placeholder="Describe your work in detail..."
                value={logDescription}
                onChange={(e) => setLogDescription(e.target.value)}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Hours Worked *</Label>
                <Input
                  type="number"
                  min="0.5"
                  max="24"
                  step="0.5"
                  placeholder="e.g., 4"
                  value={logHours}
                  onChange={(e) => setLogHours(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label>Project (Optional)</Label>
                <Input
                  placeholder="Project name"
                  value={logProject}
                  onChange={(e) => setLogProject(e.target.value)}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Tags (Optional)</Label>
              <Input
                placeholder="e.g., API, Frontend, Bug Fix (comma separated)"
                value={logTags}
                onChange={(e) => setLogTags(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSaveLog}>
              {editingLog ? 'Save Changes' : 'Add Entry'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
