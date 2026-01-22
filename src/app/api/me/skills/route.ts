import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getCurrentUser, handleError } from '@/lib/api-utils';
import { skills as skillsData } from '@/data/skills';

// Add a new skill to the current user's profile
export async function POST(req: Request) {
    try {
        const user = await getCurrentUser();

        if (!user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const body = await req.json();
        const { skillId, proficiencyLevel, yearsOfExperience } = body;

        if (!skillId || !proficiencyLevel) {
            return NextResponse.json({ error: 'Skill ID and proficiency level are required' }, { status: 400 });
        }

        // Find or create employee record
        let employee = await prisma.employee.findFirst({
            where: { userId: user.id }
        });

        if (!employee) {
            // Create new employee record for new user
            employee = await prisma.employee.create({
                data: {
                    userId: user.id!,
                    department: 'Unassigned',
                    title: 'Employee',
                    joinDate: new Date(),
                    yearsOfExperience: 0
                }
            });
        }

        // Handle both frontend data IDs (skill-1, skill-2) and actual database IDs
        let dbSkillId = skillId;
        
        // If skillId looks like a frontend data ID (skill-X), look up by name
        if (skillId.startsWith('skill-')) {
            const frontendSkill = skillsData.find(s => s.id === skillId);
            if (frontendSkill) {
                // Find the database skill by name
                const dbSkill = await prisma.skill.findFirst({
                    where: { name: frontendSkill.name }
                });
                if (dbSkill) {
                    dbSkillId = dbSkill.id;
                } else {
                    // Create the skill if it doesn't exist
                    const newSkill = await prisma.skill.create({
                        data: {
                            name: frontendSkill.name,
                            category: frontendSkill.category
                        }
                    });
                    dbSkillId = newSkill.id;
                }
            } else {
                return NextResponse.json({ error: 'Skill not found' }, { status: 404 });
            }
        }

        // Check if skill already exists for this employee
        const existingSkill = await prisma.employeeSkill.findFirst({
            where: {
                employeeId: employee.id,
                skillId: dbSkillId
            }
        });

        if (existingSkill) {
            return NextResponse.json({ error: 'You already have this skill' }, { status: 400 });
        }

        // Add the skill
        const newEmployeeSkill = await prisma.employeeSkill.create({
            data: {
                employeeId: employee.id,
                skillId: dbSkillId,
                proficiencyLevel: proficiencyLevel,
                yearsOfExperience: yearsOfExperience || 1
            },
            include: {
                skill: true
            }
        });

        return NextResponse.json({
            success: true,
            skill: {
                id: newEmployeeSkill.id,
                skillId: newEmployeeSkill.skillId,
                skillName: newEmployeeSkill.skill.name,
                category: newEmployeeSkill.skill.category,
                proficiencyLevel: newEmployeeSkill.proficiencyLevel,
                yearsOfExperience: newEmployeeSkill.yearsOfExperience
            }
        });

    } catch (error) {
        return handleError(error);
    }
}

// Delete a skill from the current user's profile
export async function DELETE(req: Request) {
    try {
        const user = await getCurrentUser();

        if (!user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { searchParams } = new URL(req.url);
        const employeeSkillId = searchParams.get('id');

        if (!employeeSkillId) {
            return NextResponse.json({ error: 'Employee skill ID is required' }, { status: 400 });
        }

        // Find the employee
        const employee = await prisma.employee.findFirst({
            where: { userId: user.id }
        });

        if (!employee) {
            return NextResponse.json({ error: 'Employee profile not found' }, { status: 404 });
        }

        // Check that this skill belongs to this employee
        const employeeSkill = await prisma.employeeSkill.findFirst({
            where: {
                id: employeeSkillId,
                employeeId: employee.id
            }
        });

        if (!employeeSkill) {
            return NextResponse.json({ error: 'Skill not found' }, { status: 404 });
        }

        // Delete the skill
        await prisma.employeeSkill.delete({
            where: { id: employeeSkillId }
        });

        return NextResponse.json({ success: true });

    } catch (error) {
        return handleError(error);
    }
}
