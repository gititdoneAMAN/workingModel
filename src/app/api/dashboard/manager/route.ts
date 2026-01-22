import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { requireAuth, handleError } from '@/lib/api-utils';

export async function GET() {
    try {
        await requireAuth('manager');

        const totalEmployees = await prisma.employee.count();
        const totalUniqueSkills = await prisma.skill.count();

        // Certifications Stats
        const totalCertifications = await prisma.employeeCertification.count();
        const certStats = await prisma.employeeCertification.groupBy({
            by: ['status'],
            _count: { status: true },
        });

        const activeCertifications = certStats.find((c: any) => c.status === 'active')?._count.status || 0;
        const expiringCertifications = certStats.find((c: any) => c.status === 'expiring_soon')?._count.status || 0;
        const expiredCertifications = certStats.find((c: any) => c.status === 'expired')?._count.status || 0;

        // Department Stats
        const deptStats = await prisma.employee.groupBy({
            by: ['department'],
            _count: { department: true },
        });

        const departmentData = deptStats.map((d: any) => ({
            name: d.department,
            count: d._count.department
        }));

        // Experience Stats
        const employeesExp = await prisma.employee.findMany({
            select: { yearsOfExperience: true }
        });

        const experienceData = [
            { range: '0-2 years', count: 0 },
            { range: '3-5 years', count: 0 },
            { range: '6-8 years', count: 0 },
            { range: '9+ years', count: 0 },
        ];

        employeesExp.forEach((e: any) => {
            const y = e.yearsOfExperience;
            if (y <= 2) experienceData[0].count++;
            else if (y <= 5) experienceData[1].count++;
            else if (y <= 8) experienceData[2].count++;
            else experienceData[3].count++;
        });

        // Top Skills
        const topSkillsGroup = await prisma.employeeSkill.groupBy({
            by: ['skillId'],
            _count: { skillId: true },
            orderBy: { _count: { skillId: 'desc' } },
            take: 8
        });

        const skillIds = topSkillsGroup.map((g: any) => g.skillId);
        const skills = await prisma.skill.findMany({
            where: { id: { in: skillIds } }
        });

        const topSkillsData = topSkillsGroup.map((g: any) => {
            const skill = skills.find((s: any) => s.id === g.skillId);
            return {
                name: skill ? skill.name : 'Unknown',
                count: g._count.skillId,
                fullName: skill ? skill.name : 'Unknown'
            };
        });

        // Employees with expiring certs
        const expiringCerts = await prisma.employeeCertification.findMany({
            where: { status: 'expiring_soon' },
            include: {
                employee: true,
                certification: true
            },
            take: 20
        });

        const employeesWithExpiringCertsMap = new Map();
        expiringCerts.forEach((ec: any) => {
            if (!employeesWithExpiringCertsMap.has(ec.employeeId)) {
                employeesWithExpiringCertsMap.set(ec.employeeId, {
                    ...ec.employee,
                    certifications: [ec]
                });
            }
        });

        const employeesWithExpiringCerts = Array.from(employeesWithExpiringCertsMap.values());

        // ====== NEW ANALYTICS DATA ======

        // 1. Skill Proficiency Distribution
        const proficiencyStats = await prisma.employeeSkill.groupBy({
            by: ['proficiencyLevel'],
            _count: { proficiencyLevel: true },
        });

        const proficiencyData = proficiencyStats.map((p: any) => ({
            name: p.proficiencyLevel.charAt(0).toUpperCase() + p.proficiencyLevel.slice(1),
            value: p._count.proficiencyLevel
        }));

        // 2. Skills by Category
        const allSkillsWithCategory = await prisma.skill.findMany({
            select: { id: true, category: true }
        });

        const skillsByCategory = await prisma.employeeSkill.groupBy({
            by: ['skillId'],
            _count: { skillId: true }
        });

        const categoryMap = new Map<string, number>();
        skillsByCategory.forEach((s: any) => {
            const skill = allSkillsWithCategory.find((sk: any) => sk.id === s.skillId);
            if (skill) {
                const currentCount = categoryMap.get(skill.category) || 0;
                categoryMap.set(skill.category, currentCount + s._count.skillId);
            }
        });

        const skillCategoryData = Array.from(categoryMap.entries())
            .map(([name, count]) => ({ name, count }))
            .sort((a, b) => b.count - a.count);

        // 3. Certification Providers Distribution
        const certsByProvider = await prisma.certification.findMany({
            include: {
                _count: {
                    select: { employees: true }
                }
            }
        });

        const providerMap = new Map<string, number>();
        certsByProvider.forEach((c: any) => {
            const currentCount = providerMap.get(c.provider) || 0;
            providerMap.set(c.provider, currentCount + c._count.employees);
        });

        const certProviderData = Array.from(providerMap.entries())
            .map(([name, count]) => ({ name, count }))
            .sort((a, b) => b.count - a.count)
            .slice(0, 6);

        // 4. Worklog Activity Trend (Last 6 months)
        const sixMonthsAgo = new Date();
        sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

        const workLogs = await prisma.workLog.findMany({
            where: {
                date: { gte: sixMonthsAgo }
            },
            select: {
                date: true,
                hoursWorked: true
            }
        });

        // Group by month
        const worklogMonthMap = new Map<string, { hours: number; entries: number }>();
        workLogs.forEach((wl: any) => {
            const monthKey = new Date(wl.date).toLocaleString('default', { month: 'short', year: '2-digit' });
            const current = worklogMonthMap.get(monthKey) || { hours: 0, entries: 0 };
            worklogMonthMap.set(monthKey, {
                hours: current.hours + wl.hoursWorked,
                entries: current.entries + 1
            });
        });

        const worklogTrendData = Array.from(worklogMonthMap.entries())
            .map(([month, data]) => ({
                month,
                hours: Math.round(data.hours),
                entries: data.entries
            }));

        // 5. Project Stats
        const projects = await prisma.project.findMany({
            select: {
                name: true,
                status: true,
                teamSize: true,
                client: true
            }
        });

        const activeProjects = projects.filter((p: any) => p.status === 'active').length;
        const completedProjects = projects.filter((p: any) => p.status === 'completed').length;

        const projectStatusData = [
            { name: 'Active', value: activeProjects },
            { name: 'Completed', value: completedProjects },
            { name: 'On Hold', value: projects.filter((p: any) => p.status === 'on_hold').length }
        ].filter(d => d.value > 0);

        const topProjectsData = projects
            .sort((a: any, b: any) => b.teamSize - a.teamSize)
            .slice(0, 5)
            .map((p: any) => ({
                name: p.name,
                teamSize: p.teamSize,
                client: p.client,
                status: p.status
            }));

        // 6. Monthly Hiring Trend (based on join dates)
        const employeesJoinDates = await prisma.employee.findMany({
            select: { joinDate: true }
        });

        const hiringMonthMap = new Map<string, number>();
        const twelveMonthsAgo = new Date();
        twelveMonthsAgo.setMonth(twelveMonthsAgo.getMonth() - 12);

        employeesJoinDates.forEach((e: any) => {
            const joinDate = new Date(e.joinDate);
            if (joinDate >= twelveMonthsAgo) {
                const monthKey = joinDate.toLocaleString('default', { month: 'short', year: '2-digit' });
                hiringMonthMap.set(monthKey, (hiringMonthMap.get(monthKey) || 0) + 1);
            }
        });

        const hiringTrendData = Array.from(hiringMonthMap.entries())
            .map(([month, count]) => ({ month, hires: count }));

        // 7. Average Skills per Employee
        const employeeSkillCounts = await prisma.employeeSkill.groupBy({
            by: ['employeeId'],
            _count: { skillId: true }
        });

        const avgSkillsPerEmployee = employeeSkillCounts.length > 0
            ? Math.round(employeeSkillCounts.reduce((acc: number, e: any) => acc + e._count.skillId, 0) / employeeSkillCounts.length * 10) / 10
            : 0;

        // 8. Average Certifications per Employee
        const employeeCertCounts = await prisma.employeeCertification.groupBy({
            by: ['employeeId'],
            _count: { certificationId: true }
        });

        const avgCertsPerEmployee = employeeCertCounts.length > 0
            ? Math.round(employeeCertCounts.reduce((acc: number, e: any) => acc + e._count.certificationId, 0) / employeeCertCounts.length * 10) / 10
            : 0;

        // 9. Total Work Hours (Last 30 days)
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

        const recentWorkLogs = await prisma.workLog.aggregate({
            where: {
                date: { gte: thirtyDaysAgo }
            },
            _sum: { hoursWorked: true },
            _count: true
        });

        const totalWorkHoursLast30Days = Math.round(recentWorkLogs._sum.hoursWorked || 0);
        const totalWorkEntriesLast30Days = recentWorkLogs._count;

        return NextResponse.json({
            // Original data
            totalEmployees,
            totalUniqueSkills,
            activeCertifications,
            expiringCertifications,
            expiredCertifications,
            departmentData,
            experienceData,
            topSkillsData,
            employeesWithExpiringCerts,
            // New analytics data
            proficiencyData,
            skillCategoryData,
            certProviderData,
            worklogTrendData,
            projectStatusData,
            topProjectsData,
            hiringTrendData,
            activeProjects,
            completedProjects,
            totalProjects: projects.length,
            avgSkillsPerEmployee,
            avgCertsPerEmployee,
            totalWorkHoursLast30Days,
            totalWorkEntriesLast30Days
        });

    } catch (error) {
        return handleError(error);
    }
}
