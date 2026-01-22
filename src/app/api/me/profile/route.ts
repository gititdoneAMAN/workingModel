import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getCurrentUser, handleError } from '@/lib/api-utils';

export async function GET() {
    try {
        const user = await getCurrentUser();

        if (!user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        // Find employee record for this user
        const employee = await prisma.employee.findFirst({
            where: { userId: user.id },
            include: {
                user: true,
                skills: {
                    include: {
                        skill: true
                    }
                },
                certifications: {
                    include: {
                        certification: true
                    }
                },
                workLogs: {
                    orderBy: { date: 'desc' },
                    take: 10
                }
            }
        });

        // If no employee record exists, this is a new user
        if (!employee) {
            return NextResponse.json({
                id: null,
                userId: user.id,
                name: user.name,
                email: user.email,
                avatar: (user as any).image || null,
                department: null,
                title: null,
                phone: null,
                location: null,
                bio: null,
                joinDate: null,
                yearsOfExperience: 0,
                skills: [],
                certifications: [],
                workLogs: [],
                isNewUser: true
            });
        }

        // Format skills for frontend
        const formattedSkills = employee.skills.map((es: any) => ({
            id: es.id,
            skillId: es.skillId,
            skillName: es.skill.name,
            category: es.skill.category,
            proficiencyLevel: es.proficiencyLevel,
            yearsOfExperience: es.yearsOfExperience
        }));

        // Format certifications for frontend
        const formattedCerts = employee.certifications.map((ec: any) => ({
            id: ec.id,
            certificationId: ec.certificationId,
            certificationName: ec.certification.name,
            provider: ec.certification.provider,
            issueDate: ec.issueDate,
            expiryDate: ec.expiryDate,
            credentialId: ec.credentialId,
            status: ec.status
        }));

        return NextResponse.json({
            id: employee.id,
            userId: employee.userId,
            name: employee.user.name,
            email: employee.user.email,
            avatar: employee.user.image,
            department: employee.department,
            title: employee.title,
            phone: employee.phone,
            location: employee.location,
            bio: employee.bio,
            joinDate: employee.joinDate,
            yearsOfExperience: employee.yearsOfExperience,
            currentProject: employee.currentProject,
            skills: formattedSkills,
            certifications: formattedCerts,
            workLogs: employee.workLogs,
            isNewUser: false
        });

    } catch (error) {
        return handleError(error);
    }
}

export async function PUT(req: Request) {
    try {
        const user = await getCurrentUser();

        if (!user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const body = await req.json();
        const { department, title, phone, location, bio } = body;

        // Find or create employee record
        let employee = await prisma.employee.findFirst({
            where: { userId: user.id }
        });

        if (!employee) {
            // Create new employee record for new user
            employee = await prisma.employee.create({
                data: {
                    userId: user.id,
                    department: department || 'Unassigned',
                    title: title || 'Employee',
                    phone: phone || null,
                    location: location || null,
                    bio: bio || null,
                    joinDate: new Date(),
                    yearsOfExperience: 0
                }
            });
        } else {
            // Update existing
            employee = await prisma.employee.update({
                where: { id: employee.id },
                data: {
                    department: department || employee.department,
                    title: title || employee.title,
                    phone: phone || employee.phone,
                    location: location || employee.location,
                    bio: bio || employee.bio
                }
            });
        }

        return NextResponse.json({ success: true, employee });

    } catch (error) {
        return handleError(error);
    }
}
