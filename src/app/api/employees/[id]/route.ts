import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { requireAuth, handleError } from '@/lib/api-utils';

export async function GET(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        await requireAuth('manager');
        const { id } = await params;

        // Find employee by ID
        const employee = await prisma.employee.findUnique({
            where: { id },
            include: {
                user: true,
                skills: { include: { skill: true } },
                certifications: { include: { certification: true } },
                workLogs: {
                    orderBy: { date: 'desc' },
                    take: 50
                }
            }
        });

        if (!employee) {
            return NextResponse.json({ error: 'Employee not found' }, { status: 404 });
        }

        // Transform to expected format
        const result = {
            id: employee.id,
            userId: employee.userId,
            name: employee.user?.name || 'Unknown',
            email: employee.user?.email || '',
            avatar: employee.user?.image || '',
            department: employee.department || 'Unassigned',
            title: employee.title || '',
            joinDate: employee.joinDate,
            yearsOfExperience: employee.yearsOfExperience || 0,
            currentProject: employee.currentProject || '',
            phone: employee.phone || '',
            location: employee.location || '',
            bio: employee.bio || '',
            skills: employee.skills.map((es: any) => ({
                id: es.id,
                skillId: es.skillId,
                skillName: es.skill?.name || '',
                category: es.skill?.category || '',
                proficiencyLevel: es.proficiencyLevel,
                yearsOfExperience: es.yearsOfExperience
            })),
            certifications: employee.certifications.map((ec: any) => ({
                id: ec.id,
                certificationId: ec.certificationId,
                certificationName: ec.certification?.name || '',
                provider: ec.certification?.provider || '',
                issueDate: ec.issueDate,
                expiryDate: ec.expiryDate,
                credentialId: ec.credentialId,
                status: ec.status
            })),
            workLogs: employee.workLogs.map((wl: any) => ({
                id: wl.id,
                date: wl.date,
                title: wl.title,
                description: wl.description,
                hoursWorked: wl.hoursWorked,
                projectName: wl.projectName,
                tags: wl.tags || []
            }))
        };

        return NextResponse.json(result);

    } catch (error) {
        return handleError(error);
    }
}
