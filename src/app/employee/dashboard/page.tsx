'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Award,
  TrendingUp,
  Calendar,
  Clock,
  AlertTriangle,
  CheckCircle2,
  BookOpen,
  Target
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend
} from 'recharts';

const CHART_COLORS = ['#6366f1', '#8b5cf6', '#ec4899', '#f43f5e'];

export default function EmployeeDashboard() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await fetch('/api/dashboard/employee');
        if (!res.ok) {
          if (res.status === 401) window.location.href = '/login';
          throw new Error('Failed to fetch dashboard data');
        }
        const json = await res.json();
        if (json.error) throw new Error(json.error);
        setData(json);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An error occurred');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] text-center">
        <h3 className="text-lg font-medium text-destructive">Error loading dashboard</h3>
        <p className="text-muted-foreground">{error}</p>
        <Button variant="outline" className="mt-4" onClick={() => window.location.reload()}>
          Retry
        </Button>
      </div>
    );
  }

  // Destructure data
  const {
    name,
    profileCompletion,
    totalSkills,
    totalCertifications,
    expiringCertifications,
    hoursLoggedThisMonth,
    workLogEntriesThisMonth,
    skillsByCategory,
    upcomingExpirations,
    proficiencyData,
    recentWorkLogs
  } = data;

  const expiredCount = upcomingExpirations ? upcomingExpirations.filter((c: any) => c.status === 'expired').length : 0;

  return (
    <div className="space-y-6">
      {/* New User Welcome Banner */}
      {data.isNewUser && (
        <Card className="border-yellow-500/50 bg-yellow-50 dark:bg-yellow-900/10">
          <CardContent className="pt-6">
            <div className="flex items-start gap-3">
              <AlertTriangle className="h-5 w-5 text-yellow-600 mt-0.5" />
              <div>
                <h3 className="font-medium text-yellow-800 dark:text-yellow-200">Welcome to TalentFinder!</h3>
                <p className="text-sm text-yellow-700 dark:text-yellow-300 mt-1">
                  Your profile is empty. Go to your <a href="/employee/profile" className="underline font-medium">Profile</a> to add your skills and certifications.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Page Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground mt-1">
          Welcome back, {name || 'User'}! Here&apos;s an overview of your professional profile.
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {/* Profile Completion */}
        <Card className="card-hover">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Profile Completion</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{profileCompletion}%</div>
            <Progress value={profileCompletion} className="mt-2 h-2" />
            <p className="text-xs text-muted-foreground mt-2">
              Complete your profile to improve visibility
            </p>
          </CardContent>
        </Card>

        {/* Total Skills */}
        <Card className="card-hover">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Skills</CardTitle>
            <BookOpen className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalSkills}</div>
            <div className="flex items-center gap-1 mt-2">
              <TrendingUp className="h-3 w-3 text-green-500" />
              <span className="text-xs text-green-500">+2 this month</span>
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Across {skillsByCategory?.length || 0} categories
            </p>
          </CardContent>
        </Card>

        {/* Certifications */}
        <Card className="card-hover">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Certifications</CardTitle>
            <Award className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalCertifications}</div>
            <div className="flex items-center gap-2 mt-2">
              {expiringCertifications > 0 && (
                <Badge variant="outline" className="text-yellow-600 border-yellow-600/30 bg-yellow-50 dark:bg-yellow-900/20">
                  <AlertTriangle className="h-3 w-3 mr-1" />
                  {expiringCertifications} expiring
                </Badge>
              )}
              {expiredCount > 0 && (
                <Badge variant="destructive">
                  {expiredCount} expired
                </Badge>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Hours Logged */}
        <Card className="card-hover">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Hours This Month</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{hoursLoggedThisMonth}h</div>
            <div className="flex items-center gap-1 mt-2">
              <Calendar className="h-3 w-3 text-muted-foreground" />
              <span className="text-xs text-muted-foreground">
                {workLogEntriesThisMonth} entries
              </span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row */}
      <div className="grid gap-6 md:grid-cols-2">
        {/* Skills by Category */}
        <Card className="card-hover">
          <CardHeader>
            <CardTitle>Skills Distribution</CardTitle>
            <CardDescription>Your skills organized by category</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={skillsByCategory} layout="vertical" margin={{ left: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis type="number" className="text-xs" />
                  <YAxis
                    dataKey="category"
                    type="category"
                    width={100}
                    className="text-xs"
                    tick={{ fontSize: 11 }}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'hsl(var(--popover))',
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '8px',
                    }}
                  />
                  <Bar
                    dataKey="count"
                    fill="oklch(0.511 0.262 276.966)"
                    radius={[0, 4, 4, 0]}
                    name="Skills"
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Proficiency Level */}
        <Card className="card-hover">
          <CardHeader>
            <CardTitle>Proficiency Levels</CardTitle>
            <CardDescription>Your skill expertise breakdown</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={proficiencyData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {proficiencyData?.map((entry: any, index: number) => (
                      <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'hsl(var(--popover))',
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '8px',
                    }}
                  />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Bottom Row */}
      <div className="grid gap-6 md:grid-cols-2">
        {/* Upcoming Expirations */}
        <Card className="card-hover">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-yellow-500" />
              Certification Alerts
            </CardTitle>
            <CardDescription>Certifications requiring attention</CardDescription>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-[200px]">
              <div className="space-y-3">
                {upcomingExpirations?.length === 0 ? (
                  <div className="flex items-center gap-2 text-sm text-muted-foreground py-4">
                    <CheckCircle2 className="h-5 w-5 text-green-500" />
                    All certifications are up to date!
                  </div>
                ) : (
                  upcomingExpirations?.map((c: any) => (
                    <div key={c.id} className="flex items-center justify-between p-3 rounded-lg border bg-card/50">
                      <div>
                        <p className="font-medium text-sm">{c.certificationName}</p>
                        <p className="text-xs text-muted-foreground">{c.provider}</p>
                      </div>
                      <div className="text-right">
                        <Badge variant={c.status === 'expired' ? 'destructive' : 'outline'} className={c.status === 'expiring_soon' ? 'text-yellow-600 border-yellow-600/30 bg-yellow-50' : ''}>
                          {c.status === 'expired' ? 'Expired' : 'Expiring Soon'}
                        </Badge>
                        <p className="text-xs text-muted-foreground mt-1">
                          {new Date(c.expiryDate).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>

        {/* Recent Work Logs */}
        <Card className="card-hover">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5 text-indigo-500" />
              Recent Work Logs
            </CardTitle>
            <CardDescription>Your latest daily entries</CardDescription>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-[200px]">
              <div className="space-y-4">
                {recentWorkLogs?.length === 0 ? (
                  <div className="text-center py-4 text-muted-foreground">No recent logs found.</div>
                ) : (
                  recentWorkLogs?.map((log: any) => (
                    <div key={log.id} className="border-l-2 border-indigo-500 pl-4 py-1">
                      <div className="flex justify-between items-start">
                        <h4 className="text-sm font-medium">{log.title}</h4>
                        <span className="text-xs text-muted-foreground">{new Date(log.date).toLocaleDateString()}</span>
                      </div>
                      <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{log.description}</p>
                      <div className="flex items-center gap-2 mt-2">
                        <Badge variant="secondary" className="text-[10px] h-5">
                          {log.hoursWorked}h
                        </Badge>
                        {log.projectName && (
                          <Badge variant="outline" className="text-[10px] h-5">
                            {log.projectName}
                          </Badge>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
