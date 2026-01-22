'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Users,
  Award,
  TrendingUp,
  AlertTriangle,
  BookOpen,
  Building,
  Target,
  Search,
  CheckCircle2,
  Download,
  Clock,
  FolderKanban,
  BarChart3,
  PieChartIcon,
  Activity,
  FileText,
  Loader2,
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
  LineChart,
  Line,
  AreaChart,
  Area,
  RadarChart,
  Radar,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
} from 'recharts';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

// Chart colors using indigo palette
const CHART_COLORS = [
  'oklch(0.511 0.262 276.966)',
  'oklch(0.585 0.233 277.117)',
  'oklch(0.673 0.215 277.117)',
  'oklch(0.785 0.151 278.698)',
  'oklch(0.457 0.24 277.023)',
  'oklch(0.398 0.195 277.366)',
];

const GRADIENT_COLORS = {
  primary: ['#6366f1', '#8b5cf6'],
  secondary: ['#3b82f6', '#06b6d4'],
  success: ['#22c55e', '#10b981'],
  warning: ['#f59e0b', '#f97316'],
};

export default function ManagerDashboard() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [downloadingPdf, setDownloadingPdf] = useState(false);
  const dashboardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await fetch('/api/dashboard/manager');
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

  const generatePDF = async () => {
    if (!data) return;
    setDownloadingPdf(true);

    try {
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      const margin = 15;
      let yPosition = margin;

      // Helper function to add page if needed
      const checkPageBreak = (spaceNeeded: number) => {
        if (yPosition + spaceNeeded > pageHeight - margin) {
          pdf.addPage();
          yPosition = margin;
          return true;
        }
        return false;
      };

      // ===== COVER PAGE =====
      // Add gradient background simulation with rectangles
      pdf.setFillColor(99, 102, 241); // Indigo
      pdf.rect(0, 0, pageWidth, 80, 'F');
      
      // Title
      pdf.setTextColor(255, 255, 255);
      pdf.setFontSize(28);
      pdf.setFont('helvetica', 'bold');
      pdf.text('Talent Analytics Report', pageWidth / 2, 35, { align: 'center' });
      
      pdf.setFontSize(14);
      pdf.setFont('helvetica', 'normal');
      pdf.text('Executive Dashboard Summary', pageWidth / 2, 48, { align: 'center' });
      
      // Date
      pdf.setFontSize(11);
      const reportDate = new Date().toLocaleDateString('en-US', { 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
      });
      pdf.text(`Generated: ${reportDate}`, pageWidth / 2, 62, { align: 'center' });
      
      yPosition = 100;
      pdf.setTextColor(0, 0, 0);

      // ===== EXECUTIVE SUMMARY =====
      pdf.setFontSize(18);
      pdf.setFont('helvetica', 'bold');
      pdf.setTextColor(99, 102, 241);
      pdf.text('Executive Summary', margin, yPosition);
      yPosition += 12;

      pdf.setFontSize(10);
      pdf.setFont('helvetica', 'normal');
      pdf.setTextColor(60, 60, 60);

      const summaryItems = [
        `Total Talent Pool: ${data.totalEmployees} employees across ${data.departmentData?.length || 0} departments`,
        `Skills Inventory: ${data.totalUniqueSkills} unique skills with an average of ${data.avgSkillsPerEmployee} skills per employee`,
        `Certifications: ${data.activeCertifications} active certifications (${data.avgCertsPerEmployee} avg per employee)`,
        `Projects: ${data.totalProjects} total projects with ${data.activeProjects} currently active`,
        `Recent Activity: ${data.totalWorkHoursLast30Days} work hours logged in the last 30 days`,
      ];

      summaryItems.forEach((item) => {
        pdf.setFillColor(248, 250, 252);
        pdf.roundedRect(margin, yPosition - 5, pageWidth - 2 * margin, 10, 2, 2, 'F');
        pdf.text(`• ${item}`, margin + 5, yPosition);
        yPosition += 14;
      });

      yPosition += 10;

      // ===== KEY METRICS =====
      checkPageBreak(60);
      pdf.setFontSize(16);
      pdf.setFont('helvetica', 'bold');
      pdf.setTextColor(99, 102, 241);
      pdf.text('Key Performance Indicators', margin, yPosition);
      yPosition += 10;

      // KPI Grid
      const kpiData = [
        ['Metric', 'Value', 'Status'],
        ['Total Employees', data.totalEmployees.toString(), '↑ Growing'],
        ['Unique Skills', data.totalUniqueSkills.toString(), 'Tracked'],
        ['Active Certifications', data.activeCertifications.toString(), 'Valid'],
        ['Expiring Soon', data.expiringCertifications.toString(), data.expiringCertifications > 0 ? '⚠ Action Needed' : '✓ OK'],
        ['Expired Certifications', data.expiredCertifications.toString(), data.expiredCertifications > 0 ? '⚠ Attention' : '✓ OK'],
        ['Active Projects', data.activeProjects?.toString() || '0', 'In Progress'],
        ['Avg Skills/Employee', data.avgSkillsPerEmployee?.toString() || '0', 'Benchmark'],
        ['Avg Certs/Employee', data.avgCertsPerEmployee?.toString() || '0', 'Benchmark'],
      ];

      autoTable(pdf, {
        startY: yPosition,
        head: [kpiData[0]],
        body: kpiData.slice(1),
        theme: 'striped',
        headStyles: { 
          fillColor: [99, 102, 241],
          textColor: 255,
          fontStyle: 'bold'
        },
        alternateRowStyles: { fillColor: [248, 250, 252] },
        margin: { left: margin, right: margin },
        styles: { fontSize: 9, cellPadding: 4 },
      });

      yPosition = (pdf as any).lastAutoTable.finalY + 15;

      // ===== DEPARTMENT DISTRIBUTION =====
      checkPageBreak(80);
      pdf.setFontSize(16);
      pdf.setFont('helvetica', 'bold');
      pdf.setTextColor(99, 102, 241);
      pdf.text('Department Distribution', margin, yPosition);
      yPosition += 10;

      if (data.departmentData && data.departmentData.length > 0) {
        const deptTableData = data.departmentData.map((d: any) => [
          d.name,
          d.count.toString(),
          `${((d.count / data.totalEmployees) * 100).toFixed(1)}%`
        ]);

        autoTable(pdf, {
          startY: yPosition,
          head: [['Department', 'Employees', 'Percentage']],
          body: deptTableData,
          theme: 'striped',
          headStyles: { 
            fillColor: [99, 102, 241],
            textColor: 255,
            fontStyle: 'bold'
          },
          alternateRowStyles: { fillColor: [248, 250, 252] },
          margin: { left: margin, right: margin },
          styles: { fontSize: 9, cellPadding: 4 },
        });

        yPosition = (pdf as any).lastAutoTable.finalY + 15;
      }

      // ===== TOP SKILLS =====
      checkPageBreak(80);
      pdf.setFontSize(16);
      pdf.setFont('helvetica', 'bold');
      pdf.setTextColor(99, 102, 241);
      pdf.text('Top Skills in Organization', margin, yPosition);
      yPosition += 10;

      if (data.topSkillsData && data.topSkillsData.length > 0) {
        const skillsTableData = data.topSkillsData.map((s: any, idx: number) => [
          (idx + 1).toString(),
          s.name,
          s.count.toString()
        ]);

        autoTable(pdf, {
          startY: yPosition,
          head: [['Rank', 'Skill', 'Employees']],
          body: skillsTableData,
          theme: 'striped',
          headStyles: { 
            fillColor: [139, 92, 246],
            textColor: 255,
            fontStyle: 'bold'
          },
          alternateRowStyles: { fillColor: [248, 250, 252] },
          margin: { left: margin, right: margin },
          styles: { fontSize: 9, cellPadding: 4 },
        });

        yPosition = (pdf as any).lastAutoTable.finalY + 15;
      }

      // ===== SKILL CATEGORIES =====
      checkPageBreak(80);
      pdf.setFontSize(16);
      pdf.setFont('helvetica', 'bold');
      pdf.setTextColor(99, 102, 241);
      pdf.text('Skills by Category', margin, yPosition);
      yPosition += 10;

      if (data.skillCategoryData && data.skillCategoryData.length > 0) {
        const categoryTableData = data.skillCategoryData.map((c: any) => [
          c.name,
          c.count.toString()
        ]);

        autoTable(pdf, {
          startY: yPosition,
          head: [['Category', 'Total Skills Assigned']],
          body: categoryTableData,
          theme: 'striped',
          headStyles: { 
            fillColor: [59, 130, 246],
            textColor: 255,
            fontStyle: 'bold'
          },
          alternateRowStyles: { fillColor: [248, 250, 252] },
          margin: { left: margin, right: margin },
          styles: { fontSize: 9, cellPadding: 4 },
        });

        yPosition = (pdf as any).lastAutoTable.finalY + 15;
      }

      // ===== EXPERIENCE DISTRIBUTION =====
      checkPageBreak(60);
      pdf.setFontSize(16);
      pdf.setFont('helvetica', 'bold');
      pdf.setTextColor(99, 102, 241);
      pdf.text('Experience Distribution', margin, yPosition);
      yPosition += 10;

      if (data.experienceData && data.experienceData.length > 0) {
        const expTableData = data.experienceData.map((e: any) => [
          e.range,
          e.count.toString(),
          `${((e.count / data.totalEmployees) * 100).toFixed(1)}%`
        ]);

        autoTable(pdf, {
          startY: yPosition,
          head: [['Experience Range', 'Employees', 'Percentage']],
          body: expTableData,
          theme: 'striped',
          headStyles: { 
            fillColor: [34, 197, 94],
            textColor: 255,
            fontStyle: 'bold'
          },
          alternateRowStyles: { fillColor: [248, 250, 252] },
          margin: { left: margin, right: margin },
          styles: { fontSize: 9, cellPadding: 4 },
        });

        yPosition = (pdf as any).lastAutoTable.finalY + 15;
      }

      // ===== PROFICIENCY LEVELS =====
      checkPageBreak(60);
      pdf.setFontSize(16);
      pdf.setFont('helvetica', 'bold');
      pdf.setTextColor(99, 102, 241);
      pdf.text('Skill Proficiency Distribution', margin, yPosition);
      yPosition += 10;

      if (data.proficiencyData && data.proficiencyData.length > 0) {
        const total = data.proficiencyData.reduce((acc: number, p: any) => acc + p.value, 0);
        const profTableData = data.proficiencyData.map((p: any) => [
          p.name,
          p.value.toString(),
          `${((p.value / total) * 100).toFixed(1)}%`
        ]);

        autoTable(pdf, {
          startY: yPosition,
          head: [['Proficiency Level', 'Count', 'Percentage']],
          body: profTableData,
          theme: 'striped',
          headStyles: { 
            fillColor: [245, 158, 11],
            textColor: 255,
            fontStyle: 'bold'
          },
          alternateRowStyles: { fillColor: [248, 250, 252] },
          margin: { left: margin, right: margin },
          styles: { fontSize: 9, cellPadding: 4 },
        });

        yPosition = (pdf as any).lastAutoTable.finalY + 15;
      }

      // ===== CERTIFICATION PROVIDERS =====
      checkPageBreak(60);
      pdf.setFontSize(16);
      pdf.setFont('helvetica', 'bold');
      pdf.setTextColor(99, 102, 241);
      pdf.text('Certifications by Provider', margin, yPosition);
      yPosition += 10;

      if (data.certProviderData && data.certProviderData.length > 0) {
        const certProviderTableData = data.certProviderData.map((c: any) => [
          c.name,
          c.count.toString()
        ]);

        autoTable(pdf, {
          startY: yPosition,
          head: [['Provider', 'Certifications']],
          body: certProviderTableData,
          theme: 'striped',
          headStyles: { 
            fillColor: [236, 72, 153],
            textColor: 255,
            fontStyle: 'bold'
          },
          alternateRowStyles: { fillColor: [248, 250, 252] },
          margin: { left: margin, right: margin },
          styles: { fontSize: 9, cellPadding: 4 },
        });

        yPosition = (pdf as any).lastAutoTable.finalY + 15;
      }

      // ===== TOP PROJECTS =====
      checkPageBreak(80);
      pdf.setFontSize(16);
      pdf.setFont('helvetica', 'bold');
      pdf.setTextColor(99, 102, 241);
      pdf.text('Top Projects by Team Size', margin, yPosition);
      yPosition += 10;

      if (data.topProjectsData && data.topProjectsData.length > 0) {
        const projectTableData = data.topProjectsData.map((p: any) => [
          p.name,
          p.client,
          p.teamSize.toString(),
          p.status.charAt(0).toUpperCase() + p.status.slice(1).replace('_', ' ')
        ]);

        autoTable(pdf, {
          startY: yPosition,
          head: [['Project', 'Client', 'Team Size', 'Status']],
          body: projectTableData,
          theme: 'striped',
          headStyles: { 
            fillColor: [6, 182, 212],
            textColor: 255,
            fontStyle: 'bold'
          },
          alternateRowStyles: { fillColor: [248, 250, 252] },
          margin: { left: margin, right: margin },
          styles: { fontSize: 9, cellPadding: 4 },
        });

        yPosition = (pdf as any).lastAutoTable.finalY + 15;
      }

      // ===== CERTIFICATION ALERTS =====
      if (data.employeesWithExpiringCerts && data.employeesWithExpiringCerts.length > 0) {
        checkPageBreak(80);
        pdf.setFontSize(16);
        pdf.setFont('helvetica', 'bold');
        pdf.setTextColor(245, 158, 11);
        pdf.text('⚠ Certification Alerts', margin, yPosition);
        yPosition += 10;

        const alertsTableData = data.employeesWithExpiringCerts.slice(0, 10).map((emp: any) => {
          const certName = emp.certifications?.[0]?.certification?.name || 'Unknown';
          const expiryDate = emp.certifications?.[0]?.expiryDate 
            ? new Date(emp.certifications[0].expiryDate).toLocaleDateString()
            : 'N/A';
          return [emp.name || 'Unknown', certName, expiryDate];
        });

        autoTable(pdf, {
          startY: yPosition,
          head: [['Employee', 'Certification', 'Expiry Date']],
          body: alertsTableData,
          theme: 'striped',
          headStyles: { 
            fillColor: [245, 158, 11],
            textColor: 255,
            fontStyle: 'bold'
          },
          alternateRowStyles: { fillColor: [254, 252, 232] },
          margin: { left: margin, right: margin },
          styles: { fontSize: 9, cellPadding: 4 },
        });
      }

      // ===== FOOTER =====
      const totalPages = pdf.getNumberOfPages();
      for (let i = 1; i <= totalPages; i++) {
        pdf.setPage(i);
        pdf.setFontSize(8);
        pdf.setTextColor(128, 128, 128);
        pdf.text(
          `Page ${i} of ${totalPages} | Talent Analytics Report | Generated: ${reportDate}`,
          pageWidth / 2,
          pageHeight - 8,
          { align: 'center' }
        );
      }

      // Save the PDF
      pdf.save(`talent-analytics-report-${new Date().toISOString().split('T')[0]}.pdf`);
    } catch (err) {
      console.error('Error generating PDF:', err);
    } finally {
      setDownloadingPdf(false);
    }
  };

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

  const {
    totalEmployees,
    totalUniqueSkills,
    activeCertifications,
    expiringCertifications,
    expiredCertifications,
    departmentData,
    experienceData,
    topSkillsData,
    employeesWithExpiringCerts,
    proficiencyData,
    skillCategoryData,
    certProviderData,
    worklogTrendData,
    projectStatusData,
    topProjectsData,
    activeProjects,
    totalProjects,
    avgSkillsPerEmployee,
    avgCertsPerEmployee,
    totalWorkHoursLast30Days,
    totalWorkEntriesLast30Days,
  } = data;

  const certStatusData = [
    { name: 'Active', value: activeCertifications },
    { name: 'Expiring', value: expiringCertifications },
    { name: 'Expired', value: expiredCertifications },
  ].filter(d => d.value > 0);

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <div className="space-y-6" ref={dashboardRef}>
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
            Executive Dashboard
          </h1>
          <p className="text-muted-foreground mt-1">
            Organization-wide talent analytics and insights
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link href="/manager/search">
            <Button>
              <Search className="mr-2 h-4 w-4" />
              Talent Search
            </Button>
          </Link>
          <Button 
            variant="outline" 
            onClick={generatePDF}
            disabled={downloadingPdf}
            className="gap-2"
          >
            {downloadingPdf ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Generating...
              </>
            ) : (
              <>
                <Download className="h-4 w-4" />
                Download Report
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Enhanced KPI Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5">
        {/* Total Employees */}
        <Card className="card-hover relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/10 to-purple-500/10" />
          <CardHeader className="flex flex-row items-center justify-between pb-2 relative">
            <CardTitle className="text-sm font-medium">Total Talent Pool</CardTitle>
            <Users className="h-4 w-4 text-indigo-500" />
          </CardHeader>
          <CardContent className="relative">
            <div className="text-2xl font-bold">{totalEmployees}</div>
            <div className="flex items-center gap-1 mt-2">
              <TrendingUp className="h-3 w-3 text-green-500" />
              <span className="text-xs text-green-500">+5% from last month</span>
            </div>
          </CardContent>
        </Card>

        {/* Unique Skills */}
        <Card className="card-hover relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 to-cyan-500/10" />
          <CardHeader className="flex flex-row items-center justify-between pb-2 relative">
            <CardTitle className="text-sm font-medium">Unique Skills</CardTitle>
            <Target className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent className="relative">
            <div className="text-2xl font-bold">{totalUniqueSkills}</div>
            <div className="flex items-center gap-1 mt-2">
              <span className="text-xs text-muted-foreground">
                {avgSkillsPerEmployee} avg per employee
              </span>
            </div>
          </CardContent>
        </Card>

        {/* Active Certifications */}
        <Card className="card-hover relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-green-500/10 to-emerald-500/10" />
          <CardHeader className="flex flex-row items-center justify-between pb-2 relative">
            <CardTitle className="text-sm font-medium">Active Certifications</CardTitle>
            <Award className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent className="relative">
            <div className="text-2xl font-bold">{activeCertifications}</div>
            <div className="flex items-center gap-2 mt-2">
              {expiringCertifications > 0 && (
                <Badge variant="outline" className="text-yellow-600 border-yellow-600/30 bg-yellow-50 dark:bg-yellow-900/20">
                  <AlertTriangle className="h-3 w-3 mr-1" />
                  {expiringCertifications} expiring
                </Badge>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Active Projects */}
        <Card className="card-hover relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-orange-500/10 to-amber-500/10" />
          <CardHeader className="flex flex-row items-center justify-between pb-2 relative">
            <CardTitle className="text-sm font-medium">Active Projects</CardTitle>
            <FolderKanban className="h-4 w-4 text-orange-500" />
          </CardHeader>
          <CardContent className="relative">
            <div className="text-2xl font-bold">{activeProjects || 0}</div>
            <div className="flex items-center gap-1 mt-2">
              <span className="text-xs text-muted-foreground">
                {totalProjects || 0} total projects
              </span>
            </div>
          </CardContent>
        </Card>

        {/* Work Hours */}
        <Card className="card-hover relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-pink-500/10 to-rose-500/10" />
          <CardHeader className="flex flex-row items-center justify-between pb-2 relative">
            <CardTitle className="text-sm font-medium">Work Hours (30d)</CardTitle>
            <Clock className="h-4 w-4 text-pink-500" />
          </CardHeader>
          <CardContent className="relative">
            <div className="text-2xl font-bold">{totalWorkHoursLast30Days || 0}</div>
            <div className="flex items-center gap-1 mt-2">
              <span className="text-xs text-muted-foreground">
                {totalWorkEntriesLast30Days || 0} entries logged
              </span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Charts Section with Tabs */}
      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList className="grid w-full grid-cols-4 lg:w-[400px]">
          <TabsTrigger value="overview" className="gap-2">
            <BarChart3 className="h-4 w-4" />
            Overview
          </TabsTrigger>
          <TabsTrigger value="skills" className="gap-2">
            <Target className="h-4 w-4" />
            Skills
          </TabsTrigger>
          <TabsTrigger value="certs" className="gap-2">
            <Award className="h-4 w-4" />
            Certs
          </TabsTrigger>
          <TabsTrigger value="activity" className="gap-2">
            <Activity className="h-4 w-4" />
            Activity
          </TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-6">
          <div className="grid gap-6 md:grid-cols-7">
            {/* Department Distribution */}
            <Card className="md:col-span-4 card-hover">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Building className="h-5 w-5 text-indigo-500" />
                  Talent Distribution
                </CardTitle>
                <CardDescription>Employees by department</CardDescription>
              </CardHeader>
              <CardContent className="pl-2">
                <div className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={departmentData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                      <defs>
                        <linearGradient id="colorDept" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#6366f1" stopOpacity={0.8}/>
                          <stop offset="95%" stopColor="#6366f1" stopOpacity={0.4}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-muted" vertical={false} />
                      <XAxis dataKey="name" className="text-xs" tickLine={false} axisLine={false} />
                      <YAxis className="text-xs" tickLine={false} axisLine={false} />
                      <Tooltip
                        cursor={{ fill: 'transparent' }}
                        contentStyle={{
                          backgroundColor: 'hsl(var(--popover))',
                          border: '1px solid hsl(var(--border))',
                          borderRadius: '8px',
                        }}
                      />
                      <Bar dataKey="count" fill="url(#colorDept)" radius={[4, 4, 0, 0]} barSize={40} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            {/* Experience Levels */}
            <Card className="md:col-span-3 card-hover">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5 text-green-500" />
                  Experience Levels
                </CardTitle>
                <CardDescription>Years of professional experience</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={experienceData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={100}
                        paddingAngle={5}
                        dataKey="count"
                        nameKey="range"
                      >
                        {experienceData.map((entry: any, index: number) => (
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

          {/* Project Status & Top Projects */}
          <div className="grid gap-6 md:grid-cols-2">
            {/* Project Status */}
            <Card className="card-hover">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <PieChartIcon className="h-5 w-5 text-orange-500" />
                  Project Status
                </CardTitle>
                <CardDescription>Overview of all projects</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[250px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={projectStatusData || []}
                        cx="50%"
                        cy="50%"
                        innerRadius={50}
                        outerRadius={80}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {(projectStatusData || []).map((entry: any, index: number) => (
                          <Cell 
                            key={`cell-${index}`} 
                            fill={index === 0 ? '#22c55e' : index === 1 ? '#3b82f6' : '#f59e0b'} 
                          />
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

            {/* Top Projects by Team Size */}
            <Card className="card-hover">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FolderKanban className="h-5 w-5 text-cyan-500" />
                  Top Projects by Team Size
                </CardTitle>
                <CardDescription>Largest project teams</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[250px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart 
                      data={topProjectsData || []} 
                      layout="vertical" 
                      margin={{ left: 10, right: 30 }}
                    >
                      <defs>
                        <linearGradient id="colorProject" x1="0" y1="0" x2="1" y2="0">
                          <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.8}/>
                          <stop offset="95%" stopColor="#06b6d4" stopOpacity={0.4}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-muted" horizontal={false} />
                      <XAxis type="number" className="text-xs" hide />
                      <YAxis
                        dataKey="name"
                        type="category"
                        width={100}
                        className="text-xs font-medium"
                        tick={{ fontSize: 10 }}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: 'hsl(var(--popover))',
                          border: '1px solid hsl(var(--border))',
                          borderRadius: '8px',
                        }}
                        formatter={(value: any) => [`${value} members`, 'Team Size']}
                      />
                      <Bar dataKey="teamSize" fill="url(#colorProject)" radius={[0, 4, 4, 0]} barSize={20} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Skills Tab */}
        <TabsContent value="skills" className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2">
            {/* Top Skills */}
            <Card className="card-hover">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BookOpen className="h-5 w-5 text-indigo-500" />
                  Top Skills
                </CardTitle>
                <CardDescription>Most common skills in the organization</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={topSkillsData} layout="vertical" margin={{ left: 40, right: 20 }}>
                      <defs>
                        <linearGradient id="colorSkills" x1="0" y1="0" x2="1" y2="0">
                          <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.8}/>
                          <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0.4}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-muted" horizontal={false} />
                      <XAxis type="number" className="text-xs" hide />
                      <YAxis
                        dataKey="name"
                        type="category"
                        width={100}
                        className="text-xs font-medium"
                        tick={{ fontSize: 11 }}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: 'hsl(var(--popover))',
                          border: '1px solid hsl(var(--border))',
                          borderRadius: '8px',
                        }}
                        formatter={(value: any) => [`${value} employees`, 'Count']}
                      />
                      <Bar dataKey="count" fill="url(#colorSkills)" radius={[0, 4, 4, 0]} barSize={20} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            {/* Skills by Category */}
            <Card className="card-hover">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Target className="h-5 w-5 text-blue-500" />
                  Skills by Category
                </CardTitle>
                <CardDescription>Distribution across skill categories</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={skillCategoryData || []} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                      <defs>
                        <linearGradient id="colorCategory" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8}/>
                          <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.4}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-muted" vertical={false} />
                      <XAxis dataKey="name" className="text-xs" tickLine={false} axisLine={false} angle={-45} textAnchor="end" height={80} />
                      <YAxis className="text-xs" tickLine={false} axisLine={false} />
                      <Tooltip
                        cursor={{ fill: 'transparent' }}
                        contentStyle={{
                          backgroundColor: 'hsl(var(--popover))',
                          border: '1px solid hsl(var(--border))',
                          borderRadius: '8px',
                        }}
                      />
                      <Bar dataKey="count" fill="url(#colorCategory)" radius={[4, 4, 0, 0]} barSize={35} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Skill Proficiency Distribution */}
          <Card className="card-hover">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5 text-purple-500" />
                Skill Proficiency Distribution
              </CardTitle>
              <CardDescription>Employee skill levels across the organization</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={proficiencyData || []}
                      cx="50%"
                      cy="50%"
                      innerRadius={80}
                      outerRadius={120}
                      paddingAngle={5}
                      dataKey="value"
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    >
                      {(proficiencyData || []).map((entry: any, index: number) => (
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
        </TabsContent>

        {/* Certifications Tab */}
        <TabsContent value="certs" className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2">
            {/* Certification Status */}
            <Card className="card-hover">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Award className="h-5 w-5 text-green-500" />
                  Certification Status
                </CardTitle>
                <CardDescription>Overview of all certifications</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={certStatusData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={100}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {certStatusData.map((entry: any, index: number) => (
                          <Cell 
                            key={`cell-${index}`} 
                            fill={entry.name === 'Active' ? '#22c55e' : entry.name === 'Expiring' ? '#f59e0b' : '#ef4444'} 
                          />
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

            {/* Certifications by Provider */}
            <Card className="card-hover">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="h-5 w-5 text-pink-500" />
                  By Provider
                </CardTitle>
                <CardDescription>Certifications grouped by provider</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={certProviderData || []} layout="vertical" margin={{ left: 20, right: 30 }}>
                      <defs>
                        <linearGradient id="colorProvider" x1="0" y1="0" x2="1" y2="0">
                          <stop offset="5%" stopColor="#ec4899" stopOpacity={0.8}/>
                          <stop offset="95%" stopColor="#ec4899" stopOpacity={0.4}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-muted" horizontal={false} />
                      <XAxis type="number" className="text-xs" hide />
                      <YAxis
                        dataKey="name"
                        type="category"
                        width={80}
                        className="text-xs font-medium"
                        tick={{ fontSize: 10 }}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: 'hsl(var(--popover))',
                          border: '1px solid hsl(var(--border))',
                          borderRadius: '8px',
                        }}
                        formatter={(value: any) => [`${value} certifications`, 'Count']}
                      />
                      <Bar dataKey="count" fill="url(#colorProvider)" radius={[0, 4, 4, 0]} barSize={20} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Expiring Certifications List */}
          <Card className="card-hover">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-yellow-500" />
                Certification Alerts
              </CardTitle>
              <CardDescription>Employees with expiring or expired certifications</CardDescription>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[300px]">
                <div className="space-y-4">
                  {employeesWithExpiringCerts.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">
                      <CheckCircle2 className="h-8 w-8 text-green-500 mx-auto mb-2" />
                      All certifications are up to date
                    </div>
                  ) : (
                    employeesWithExpiringCerts.map((emp: any) => (
                      <div key={emp.id} className="flex items-start justify-between p-3 rounded-lg border bg-card/50">
                        <div className="flex items-start gap-3">
                          <Avatar className="h-9 w-9">
                            <AvatarImage src={emp.avatar} alt={emp.name} />
                            <AvatarFallback>{getInitials(emp.name || 'Unknown User')}</AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="font-medium text-sm">{emp.name}</p>
                            {emp.certifications && emp.certifications.map((cert: any) => (
                              <p key={cert.id} className="text-xs text-muted-foreground mt-0.5">
                                {cert.certification?.name || cert.certificationName} - {new Date(cert.expiryDate).toLocaleDateString()}
                              </p>
                            ))}
                          </div>
                        </div>
                        <Badge variant="outline" className="text-yellow-600 border-yellow-600/30 bg-yellow-50">
                          Expiring
                        </Badge>
                      </div>
                    ))
                  )}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Activity Tab */}
        <TabsContent value="activity" className="space-y-6">
          {/* Worklog Activity Trend */}
          <Card className="card-hover">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity className="h-5 w-5 text-cyan-500" />
                Work Activity Trend
              </CardTitle>
              <CardDescription>Hours logged and entries over the past 6 months</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-[350px]">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={worklogTrendData || []} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                    <defs>
                      <linearGradient id="colorHours" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.8}/>
                        <stop offset="95%" stopColor="#06b6d4" stopOpacity={0.1}/>
                      </linearGradient>
                      <linearGradient id="colorEntries" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.8}/>
                        <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0.1}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-muted" vertical={false} />
                    <XAxis dataKey="month" className="text-xs" tickLine={false} axisLine={false} />
                    <YAxis className="text-xs" tickLine={false} axisLine={false} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'hsl(var(--popover))',
                        border: '1px solid hsl(var(--border))',
                        borderRadius: '8px',
                      }}
                    />
                    <Legend />
                    <Area 
                      type="monotone" 
                      dataKey="hours" 
                      stroke="#06b6d4" 
                      fillOpacity={1} 
                      fill="url(#colorHours)" 
                      name="Hours Logged"
                    />
                    <Area 
                      type="monotone" 
                      dataKey="entries" 
                      stroke="#8b5cf6" 
                      fillOpacity={1} 
                      fill="url(#colorEntries)" 
                      name="Log Entries"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {/* Quick Stats */}
          <div className="grid gap-4 md:grid-cols-3">
            <Card className="card-hover">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Total Work Hours (30d)</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{totalWorkHoursLast30Days || 0}</div>
                <p className="text-sm text-muted-foreground mt-1">hours logged</p>
              </CardContent>
            </Card>
            <Card className="card-hover">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Work Entries (30d)</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{totalWorkEntriesLast30Days || 0}</div>
                <p className="text-sm text-muted-foreground mt-1">log entries</p>
              </CardContent>
            </Card>
            <Card className="card-hover">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Avg Hours/Entry</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">
                  {totalWorkEntriesLast30Days > 0 
                    ? (totalWorkHoursLast30Days / totalWorkEntriesLast30Days).toFixed(1) 
                    : 0}
                </div>
                <p className="text-sm text-muted-foreground mt-1">hours per entry</p>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
