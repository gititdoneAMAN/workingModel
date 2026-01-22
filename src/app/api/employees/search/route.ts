import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { requireAuth, getCurrentUser, handleError } from '@/lib/api-utils';

export async function GET(req: NextRequest) {
    try {
        await requireAuth('manager');
        const currentUser = await getCurrentUser();

        const searchParams = req.nextUrl.searchParams;
        const query = searchParams.get('query') || '';
        const skillIds = searchParams.get('skills')?.split(',').filter(Boolean) || [];
        const certIds = searchParams.get('certifications')?.split(',').filter(Boolean) || [];
        const departments = searchParams.get('departments')?.split(',').filter(Boolean) || [];
        const experienceMin = parseInt(searchParams.get('experienceMin') || '0');
        const experienceMax = parseInt(searchParams.get('experienceMax') || '100');

        // Build where clause
        const where: any = {
            AND: []
        };

        // Exclude the current manager from search results
        if (currentUser?.id) {
            where.AND.push({
                userId: { not: currentUser.id }
            });
        }

        // Experience filter
        where.AND.push({
            yearsOfExperience: {
                gte: experienceMin,
                lte: experienceMax
            }
        });

        // Department filter
        if (departments.length > 0) {
            where.AND.push({
                department: { in: departments }
            });
        }

        // Text search (name, email, title)
        if (query) {
            where.AND.push({
                OR: [
                    { user: { name: { contains: query, mode: 'insensitive' } } },
                    { user: { email: { contains: query, mode: 'insensitive' } } },
                    { title: { contains: query, mode: 'insensitive' } },
                ]
            });
        }

        // Skills filter - get skill IDs from database based on skill names
        if (skillIds.length > 0) {
            // If skillIds are frontend data IDs (skill-1, skill-2), we need to map them
            // First find the database skill IDs
            const skillsData = await prisma.skill.findMany({
                where: {
                    OR: skillIds.map(id => {
                        if (id.startsWith('skill-')) {
                            // This is a frontend ID, need to match by name
                            const skillNumber = parseInt(id.replace('skill-', ''));
                            return {}; // Will be handled below
                        }
                        return { id };
                    })
                }
            });

            // Get all skills to map frontend IDs
            const allSkills = await prisma.skill.findMany();
            const dbSkillIds = skillIds.map(frontendId => {
                // Map frontend skill-X ID to database ID by finding skill with same index
                if (frontendId.startsWith('skill-')) {
                    // We need to match by looking at the skill data file
                    // For now, just use the ID directly and hope it matches
                    return frontendId;
                }
                return frontendId;
            });

            where.AND.push({
                skills: {
                    some: {
                        OR: [
                            { skillId: { in: dbSkillIds } },
                            { skill: { name: { in: skillIds } } }
                        ]
                    }
                }
            });
        }

        // Certifications filter
        if (certIds.length > 0) {
            where.AND.push({
                certifications: {
                    some: {
                        OR: [
                            { certificationId: { in: certIds } },
                            { certification: { name: { in: certIds } } }
                        ]
                    }
                }
            });
        }

        // Remove empty AND array if no filters
        if (where.AND.length === 0) {
            delete where.AND;
        }

        const employees = await prisma.employee.findMany({
            where,
            include: {
                user: true,
                skills: { include: { skill: true } },
                certifications: { include: { certification: true } }
            },
            orderBy: { user: { name: 'asc' } },
            take: 100
        });

        // Transform to expected format
        const result = employees.map((emp: any) => ({
            id: emp.id,
            name: emp.user?.name || 'Unknown',
            email: emp.user?.email || '',
            avatar: emp.user?.image || '',
            department: emp.department || 'Unassigned',
            title: emp.title || '',
            yearsOfExperience: emp.yearsOfExperience || 0,
            currentProject: emp.currentProject || '',
            skills: emp.skills.map((es: any) => ({
                id: es.id,
                skillId: es.skillId,
                skillName: es.skill?.name || '',
                category: es.skill?.category || '',
                proficiencyLevel: es.proficiencyLevel,
                yearsOfExperience: es.yearsOfExperience
            })),
            certifications: emp.certifications.map((ec: any) => ({
                id: ec.id,
                certificationId: ec.certificationId,
                certificationName: ec.certification?.name || '',
                provider: ec.certification?.provider || '',
                issueDate: ec.issueDate,
                expiryDate: ec.expiryDate,
                credentialId: ec.credentialId,
                status: ec.status
            }))
        }));

        // Also return departments for the filter dropdown
        const allDepartments = await prisma.employee.groupBy({
            by: ['department'],
        });

        return NextResponse.json({
            employees: result,
            departments: allDepartments.map((d: any) => d.department).filter(Boolean)
        });

    } catch (error) {
        return handleError(error);
    }
}
