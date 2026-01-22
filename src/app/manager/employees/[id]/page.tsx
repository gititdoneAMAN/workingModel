'use client';

import React, { use, useState, useEffect } from 'react';
import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { 
  ArrowLeft,
  User,
  Mail,
  Phone,
  MapPin,
  Briefcase,
  Calendar,
  Award,
  BookOpen,
  Clock,
  FileText,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Download,
  TrendingUp,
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
  Legend,
} from 'recharts';

const CHART_COLORS = [
  'oklch(0.511 0.262 276.966)',
  'oklch(0.585 0.233 277.117)',
  'oklch(0.673 0.215 277.117)',
  'oklch(0.785 0.151 278.698)',
];

interface EmployeeSkill {
  id: string;
  skillId: string;
  skillName: string;
  category: string;
  proficiencyLevel: string;
  yearsOfExperience: number;
}

interface EmployeeCertification {
  id: string;
  certificationId: string;
  certificationName: string;
  provider: string;
  issueDate: string;
  expiryDate: string;
  credentialId: string;
  status: string;
}

interface WorkLog {
  id: string;
  date: string;
  title: string;
  description: string;
  hoursWorked: number;
  projectName: string;
  tags: string[];
}

interface Employee {
  id: string;
  name: string;
  email: string;
  avatar: string;
  department: string;
  title: string;
  joinDate: string;
  yearsOfExperience: number;
  currentProject: string;
  phone: string;
  location: string;
  bio: string;
  skills: EmployeeSkill[];
  certifications: EmployeeCertification[];
  workLogs: WorkLog[];
}

export default function EmployeeDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const resolvedParams = use(params);
  const [employee, setEmployee] = useState<Employee | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchEmployee = async () => {
      try {
        const res = await fetch(`/api/employees/${resolvedParams.id}`);
        if (!res.ok) {
          if (res.status === 401) {
            window.location.href = '/login';
            return;
          }
          if (res.status === 404) {
            setError('Employee not found');
            return;
          }
          throw new Error('Failed to fetch employee');
        }
        const data = await res.json();
        setEmployee(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An error occurred');
      } finally {
        setLoading(false);
      }
    };
    fetchEmployee();
  }, [resolvedParams.id]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (error || !employee) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <User className="h-16 w-16 text-muted-foreground mb-4" />
        <h2 className="text-xl font-semibold mb-2">Employee Not Found</h2>
        <p className="text-muted-foreground mb-4">
          {error || "The employee you're looking for doesn't exist."}
        </p>
        <Link href="/manager/employees">
          <Button>Back to Employees</Button>
        </Link>
      </div>
    );
  }

  const workLogs = employee.workLogs || [];

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const getProficiencyColor = (level: string) => {
    switch (level) {
      case 'expert': return 'bg-indigo-600 text-white';
      case 'advanced': return 'bg-indigo-500 text-white';
      case 'intermediate': return 'bg-indigo-400 text-white';
      case 'beginner': return 'bg-indigo-300 text-indigo-900';
      default: return 'bg-gray-200 text-gray-800';
    }
  };

  // Skills by category for chart
  const skillsByCategory = employee.skills.reduce((acc, skill) => {
    const existing = acc.find(item => item.category === skill.category);
    if (existing) {
      existing.count += 1;
    } else {
      acc.push({ category: skill.category, count: 1 });
    }
    return acc;
  }, [] as { category: string; count: number }[]);

  // Proficiency distribution
  const proficiencyData = [
    { name: 'Expert', value: employee.skills.filter(s => s.proficiencyLevel === 'expert').length },
    { name: 'Advanced', value: employee.skills.filter(s => s.proficiencyLevel === 'advanced').length },
    { name: 'Intermediate', value: employee.skills.filter(s => s.proficiencyLevel === 'intermediate').length },
    { name: 'Beginner', value: employee.skills.filter(s => s.proficiencyLevel === 'beginner').length },
  ].filter(d => d.value > 0);

  // Monthly work summary
  const currentMonth = new Date().getMonth();
  const currentYear = new Date().getFullYear();
  const thisMonthLogs = workLogs.filter(log => {
    const logDate = new Date(log.date);
    return logDate.getMonth() === currentMonth && logDate.getFullYear() === currentYear;
  });
  const totalHoursThisMonth = thisMonthLogs.reduce((sum, log) => sum + log.hoursWorked, 0);

  // Certification stats
  const activeCerts = employee.certifications.filter(c => c.status === 'active').length;
  const expiringCerts = employee.certifications.filter(c => c.status === 'expiring_soon').length;
  const expiredCerts = employee.certifications.filter(c => c.status === 'expired').length;

  return (
    <div className="space-y-6">
      {/* Back Button & Header */}
      <div className="flex items-center gap-4">
        <Link href="/manager/employees">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </Link>
        <div className="flex-1">
          <h1 className="text-3xl font-bold tracking-tight">Employee Profile</h1>
          <p className="text-muted-foreground mt-1">
            Detailed view of {employee.name}&apos;s profile and performance
          </p>
        </div>
        <Button variant="outline" className="gap-2">
          <Download className="h-4 w-4" />
          Export Report
        </Button>
      </div>

      {/* Profile Overview Card */}
      <Card className="card-hover overflow-hidden">
        <div className="h-2 bg-gradient-to-r from-indigo-500 to-indigo-700" />
        <CardContent className="pt-6">
          <div className="flex flex-col md:flex-row gap-6">
            {/* Avatar & Basic Info */}
            <div className="flex flex-col items-center md:items-start gap-4">
              <Avatar className="h-28 w-28 border-4 border-primary/20">
                <AvatarImage src={employee.avatar} alt={employee.name} />
                <AvatarFallback className="text-3xl bg-primary text-primary-foreground">
                  {getInitials(employee.name)}
                </AvatarFallback>
              </Avatar>
              <div className="text-center md:text-left">
                <Badge className="mb-2">{employee.department}</Badge>
                <h2 className="text-2xl font-bold">{employee.name}</h2>
                <p className="text-muted-foreground">{employee.title}</p>
              </div>
            </div>

            {/* Contact & Work Info */}
            <div className="flex-1 grid gap-4 sm:grid-cols-2 md:grid-cols-3">
              <div className="space-y-1">
                <span className="text-xs text-muted-foreground flex items-center gap-1">
                  <Mail className="h-3 w-3" /> Email
                </span>
                <p className="text-sm font-medium">{employee.email}</p>
              </div>
              <div className="space-y-1">
                <span className="text-xs text-muted-foreground flex items-center gap-1">
                  <Phone className="h-3 w-3" /> Phone
                </span>
                <p className="text-sm font-medium">{employee.phone}</p>
              </div>
              <div className="space-y-1">
                <span className="text-xs text-muted-foreground flex items-center gap-1">
                  <MapPin className="h-3 w-3" /> Location
                </span>
                <p className="text-sm font-medium">{employee.location}</p>
              </div>
              <div className="space-y-1">
                <span className="text-xs text-muted-foreground flex items-center gap-1">
                  <Briefcase className="h-3 w-3" /> Current Project
                </span>
                <p className="text-sm font-medium">{employee.currentProject || 'N/A'}</p>
              </div>
              <div className="space-y-1">
                <span className="text-xs text-muted-foreground flex items-center gap-1">
                  <Calendar className="h-3 w-3" /> Join Date
                </span>
                <p className="text-sm font-medium">
                  {new Date(employee.joinDate).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                  })}
                </p>
              </div>
              <div className="space-y-1">
                <span className="text-xs text-muted-foreground flex items-center gap-1">
                  <TrendingUp className="h-3 w-3" /> Experience
                </span>
                <p className="text-sm font-medium">{employee.yearsOfExperience} years</p>
              </div>
            </div>
          </div>

          {employee.bio && (
            <>
              <Separator className="my-6" />
              <div>
                <span className="text-xs text-muted-foreground">About</span>
                <p className="mt-1 text-sm">{employee.bio}</p>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* Quick Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card className="card-hover">
          <CardContent className="pt-6">
            <div className="flex items-center gap-2">
              <BookOpen className="h-5 w-5 text-indigo-500" />
              <span className="text-sm font-medium">Total Skills</span>
            </div>
            <div className="mt-2 text-3xl font-bold">{employee.skills.length}</div>
          </CardContent>
        </Card>
        <Card className="card-hover">
          <CardContent className="pt-6">
            <div className="flex items-center gap-2">
              <Award className="h-5 w-5 text-indigo-500" />
              <span className="text-sm font-medium">Certifications</span>
            </div>
            <div className="mt-2 flex items-end gap-2">
              <span className="text-3xl font-bold">{activeCerts}</span>
              <span className="text-sm text-muted-foreground mb-1">active</span>
            </div>
            {expiringCerts > 0 && (
              <Badge variant="outline" className="text-yellow-600 border-yellow-600/30 bg-yellow-50 dark:bg-yellow-900/20 mt-2">
                {expiringCerts} expiring
              </Badge>
            )}
          </CardContent>
        </Card>
        <Card className="card-hover">
          <CardContent className="pt-6">
            <div className="flex items-center gap-2">
              <Clock className="h-5 w-5 text-indigo-500" />
              <span className="text-sm font-medium">Hours This Month</span>
            </div>
            <div className="mt-2 text-3xl font-bold">{totalHoursThisMonth}h</div>
          </CardContent>
        </Card>
        <Card className="card-hover">
          <CardContent className="pt-6">
            <div className="flex items-center gap-2">
              <FileText className="h-5 w-5 text-indigo-500" />
              <span className="text-sm font-medium">Log Entries</span>
            </div>
            <div className="mt-2 text-3xl font-bold">{thisMonthLogs.length}</div>
            <span className="text-xs text-muted-foreground">this month</span>
          </CardContent>
        </Card>
      </div>

      {/* Tabs for detailed sections */}
      <Tabs defaultValue="skills" className="w-full">
        <TabsList>
          <TabsTrigger value="skills">Skills ({employee.skills.length})</TabsTrigger>
          <TabsTrigger value="certifications">Certifications ({employee.certifications.length})</TabsTrigger>
          <TabsTrigger value="worklog">Work Log</TabsTrigger>
          <TabsTrigger value="report">Monthly Report</TabsTrigger>
        </TabsList>

        {/* Skills Tab */}
        <TabsContent value="skills" className="mt-6">
          <div className="grid gap-6 md:grid-cols-2">
            {/* Skills List */}
            <Card className="card-hover">
              <CardHeader>
                <CardTitle>Skills Overview</CardTitle>
                <CardDescription>All skills with proficiency levels</CardDescription>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-[400px]">
                  <div className="space-y-4 pr-4">
                    {employee.skills.map((skill) => (
                      <div
                        key={skill.id}
                        className="flex items-center justify-between p-3 rounded-lg bg-accent/50"
                      >
                        <div>
                          <p className="font-medium">{skill.skillName}</p>
                          <p className="text-xs text-muted-foreground">{skill.category}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-muted-foreground">
                            {skill.yearsOfExperience}y exp
                          </span>
                          <Badge className={getProficiencyColor(skill.proficiencyLevel)}>
                            {skill.proficiencyLevel}
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>

            {/* Skills Charts */}
            <div className="space-y-6">
              <Card className="card-hover">
                <CardHeader>
                  <CardTitle>By Category</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-[180px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={skillsByCategory} layout="vertical">
                        <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                        <XAxis type="number" />
                        <YAxis dataKey="category" type="category" width={100} tick={{ fontSize: 11 }} />
                        <Tooltip />
                        <Bar dataKey="count" fill="oklch(0.511 0.262 276.966)" radius={[0, 4, 4, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>

              <Card className="card-hover">
                <CardHeader>
                  <CardTitle>Proficiency Levels</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-[180px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={proficiencyData}
                          cx="50%"
                          cy="50%"
                          innerRadius={40}
                          outerRadius={70}
                          paddingAngle={5}
                          dataKey="value"
                        >
                          {proficiencyData.map((_, index) => (
                            <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip />
                        <Legend />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>

        {/* Certifications Tab */}
        <TabsContent value="certifications" className="mt-6">
          <Card className="card-hover">
            <CardHeader>
              <CardTitle>Certifications</CardTitle>
              <CardDescription>All professional certifications and their status</CardDescription>
            </CardHeader>
            <CardContent>
              {employee.certifications.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12">
                  <Award className="h-12 w-12 text-muted-foreground mb-4" />
                  <p className="text-muted-foreground">No certifications on record</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {employee.certifications.map((cert) => {
                    const expiryDate = new Date(cert.expiryDate);
                    const today = new Date();
                    const daysUntilExpiry = Math.ceil(
                      (expiryDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
                    );

                    return (
                      <div
                        key={cert.id}
                        className="flex items-center justify-between p-4 rounded-lg border bg-card"
                      >
                        <div className="flex items-center gap-4">
                          <div className={`flex h-12 w-12 items-center justify-center rounded-lg ${
                            cert.status === 'active' ? 'bg-green-100 dark:bg-green-900/30' :
                            cert.status === 'expiring_soon' ? 'bg-yellow-100 dark:bg-yellow-900/30' :
                            'bg-red-100 dark:bg-red-900/30'
                          }`}>
                            <Award className={`h-6 w-6 ${
                              cert.status === 'active' ? 'text-green-600' :
                              cert.status === 'expiring_soon' ? 'text-yellow-600' :
                              'text-red-600'
                            }`} />
                          </div>
                          <div>
                            <p className="font-medium">{cert.certificationName}</p>
                            <p className="text-sm text-muted-foreground">{cert.provider}</p>
                            <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground">
                              <span>Issued: {new Date(cert.issueDate).toLocaleDateString()}</span>
                              <span>•</span>
                              <span>Expires: {expiryDate.toLocaleDateString()}</span>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          {cert.status === 'active' && (
                            <Badge className="bg-green-600">
                              <CheckCircle2 className="h-3 w-3 mr-1" />
                              Active
                            </Badge>
                          )}
                          {cert.status === 'expiring_soon' && (
                            <Badge variant="outline" className="text-yellow-600 border-yellow-600/30 bg-yellow-50 dark:bg-yellow-900/20">
                              <AlertTriangle className="h-3 w-3 mr-1" />
                              {daysUntilExpiry} days left
                            </Badge>
                          )}
                          {cert.status === 'expired' && (
                            <Badge variant="destructive">
                              <XCircle className="h-3 w-3 mr-1" />
                              Expired
                            </Badge>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Work Log Tab */}
        <TabsContent value="worklog" className="mt-6">
          <Card className="card-hover">
            <CardHeader>
              <CardTitle>Recent Work Log Entries</CardTitle>
              <CardDescription>Employee&apos;s daily work activities</CardDescription>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[500px]">
                <div className="space-y-4 pr-4">
                  {workLogs.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-12">
                      <FileText className="h-12 w-12 text-muted-foreground mb-4" />
                      <p className="text-muted-foreground">No work log entries found</p>
                    </div>
                  ) : (
                    workLogs.map((log) => (
                      <div
                        key={log.id}
                        className="p-4 rounded-lg border bg-card"
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-2">
                              <h4 className="font-medium">{log.title}</h4>
                              <Badge variant="secondary">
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
                              <div className="flex flex-wrap gap-1 mt-2">
                                {log.tags.map((tag, idx) => (
                                  <Badge key={idx} variant="outline" className="text-xs">
                                    {tag}
                                  </Badge>
                                ))}
                              </div>
                            )}
                          </div>
                          <div className="text-sm text-muted-foreground">
                            {new Date(log.date).toLocaleDateString('en-US', {
                              month: 'short',
                              day: 'numeric',
                            })}
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Monthly Report Tab */}
        <TabsContent value="report" className="mt-6">
          <Card className="card-hover">
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Monthly Report - {new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</CardTitle>
                <CardDescription>Auto-generated summary of employee activities</CardDescription>
              </div>
              <Button className="gap-2">
                <Download className="h-4 w-4" />
                Download PDF
              </Button>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {/* Summary Section */}
                <div className="p-4 rounded-lg bg-accent">
                  <h4 className="font-semibold mb-3">Executive Summary</h4>
                  <div className="grid gap-4 md:grid-cols-3">
                    <div>
                      <span className="text-sm text-muted-foreground">Total Hours Logged</span>
                      <p className="text-2xl font-bold">{totalHoursThisMonth}h</p>
                    </div>
                    <div>
                      <span className="text-sm text-muted-foreground">Work Entries</span>
                      <p className="text-2xl font-bold">{thisMonthLogs.length}</p>
                    </div>
                    <div>
                      <span className="text-sm text-muted-foreground">Average Per Entry</span>
                      <p className="text-2xl font-bold">
                        {thisMonthLogs.length > 0 ? (totalHoursThisMonth / thisMonthLogs.length).toFixed(1) : 0}h
                      </p>
                    </div>
                  </div>
                </div>

                {/* Key Activities */}
                <div>
                  <h4 className="font-semibold mb-3">Key Activities</h4>
                  <ul className="space-y-2">
                    {thisMonthLogs.slice(0, 5).map((log, idx) => (
                      <li key={log.id} className="flex items-start gap-2 text-sm">
                        <span className="text-indigo-500 font-bold">{idx + 1}.</span>
                        <span>{log.title} - {log.description.slice(0, 100)}...</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Skills Status */}
                <div>
                  <h4 className="font-semibold mb-3">Skills & Certifications Status</h4>
                  <div className="grid gap-2">
                    <div className="flex justify-between items-center p-2 rounded bg-accent/50">
                      <span className="text-sm">Total Skills</span>
                      <span className="font-medium">{employee.skills.length}</span>
                    </div>
                    <div className="flex justify-between items-center p-2 rounded bg-accent/50">
                      <span className="text-sm">Active Certifications</span>
                      <span className="font-medium text-green-600">{activeCerts}</span>
                    </div>
                    {expiringCerts > 0 && (
                      <div className="flex justify-between items-center p-2 rounded bg-yellow-50 dark:bg-yellow-900/20">
                        <span className="text-sm">Expiring Soon</span>
                        <span className="font-medium text-yellow-600">{expiringCerts}</span>
                      </div>
                    )}
                    {expiredCerts > 0 && (
                      <div className="flex justify-between items-center p-2 rounded bg-red-50 dark:bg-red-900/20">
                        <span className="text-sm">Expired</span>
                        <span className="font-medium text-red-600">{expiredCerts}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
