import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { requireAuth, handleError } from '@/lib/api-utils';

export async function GET() {
    try {
        const user = await requireAuth(); // Allow any role to view their own "employee" dashboard? Or restrict?
        // Let's allow any authenticated user to see their employee dashboard if they have a profile

        const employee = await prisma.employee.findFirst({
            where: { userId: user.id },
            include: {
                skills: { include: { skill: true } },
                certifications: { include: { certification: true } },
                workLogs: {
                    orderBy: { date: 'desc' },
                    take: 50 // Recent logs
                },
            }
        });

        // If no employee profile exists, return empty dashboard for new users
        if (!employee) {
            return NextResponse.json({
                name: user.name || 'New User',
                title: null,
                department: null,
                avatar: (user as any).image || null,
                profileCompletion: 10,
                totalSkills: 0,
                totalCertifications: 0,
                expiringCertifications: 0,
                workLogEntriesThisMonth: 0,
                hoursLoggedThisMonth: 0,
                upcomingExpirations: [],
                recentWorkLogs: [],
                skillsByCategory: [],
                proficiencyData: [],
                isNewUser: true
            });
        }

        // Compute metrics
        const now = new Date();
        const currentMonth = now.getMonth();
        const currentYear = now.getFullYear();

        const totalSkills = employee.skills.length;
        const totalCertifications = employee.certifications.length;

        const expiringCertifications = employee.certifications
            .filter((c: any) => c.status === 'expiring_soon').length;

        const workLogEntriesThisMonth = employee.workLogs
            .filter((log: any) => {
                const logDate = new Date(log.date);
                return logDate.getMonth() === now.getMonth() &&
                    logDate.getFullYear() === now.getFullYear();
            }).length;

        const hoursLoggedThisMonth = employee.workLogs
            .filter((log: any) => {
                const logDate = new Date(log.date);
                return logDate.getMonth() === now.getMonth() &&
                    logDate.getFullYear() === now.getFullYear();
            })
            .reduce((sum: any, log: any) => sum + log.hoursWorked, 0);

        const skillsByCategory = employee.skills.reduce((acc: any, empSkill: any) => {
            const category = empSkill.skill.category;
            const item = acc.find((i: any) => i.category === category);
            if (item) {
                item.count++;
            } else {
                acc.push({ category, count: 1, fill: 'var(--color-1)' });
            }
            return acc;
        }, []);

        // Profile completion (dummy calculation)
        const profileCompletion = 85;

        const upcomingExpirations = employee.certifications
            .filter((c: any) => c.status !== 'active')
            .map((c: any) => ({
                id: c.id,
                certificationName: c.certification.name,
                provider: c.certification.provider,
                status: c.status,
                expiryDate: c.expiryDate
            }));

        // Proficiency distribution
        const proficiencyLevels: Record<string, number> = {
            expert: 0,
            advanced: 0,
            intermediate: 0,
            beginner: 0
        };

        employee.skills.forEach((s: any) => {
            const level = s.proficiencyLevel.toLowerCase();
            if (proficiencyLevels[level] !== undefined) {
                proficiencyLevels[level]++;
            }
        });

        const proficiencyData = Object.entries(proficiencyLevels)
            .map(([name, value]) => ({ name: name.charAt(0).toUpperCase() + name.slice(1), value }))
            .filter(d => d.value > 0);

        return NextResponse.json({
            name: user.name,
            title: employee.title,
            department: employee.department,
            avatar: user.image,
            profileCompletion,
            totalSkills,
            totalCertifications,
            expiringCertifications,
            workLogEntriesThisMonth,
            hoursLoggedThisMonth,
            upcomingExpirations,
            recentWorkLogs: employee.workLogs.slice(0, 5),
            skillsByCategory,
            proficiencyData
        });

    } catch (error) {
        return handleError(error);
    }
}
