import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getCurrentUser, handleError } from '@/lib/api-utils';

// Get all work logs for the current user
export async function GET() {
    try {
        const user = await getCurrentUser();

        if (!user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        // Find employee record for this user
        const employee = await prisma.employee.findFirst({
            where: { userId: user.id }
        });

        // If no employee record exists, return empty array
        if (!employee) {
            return NextResponse.json({ workLogs: [] });
        }

        const workLogs = await prisma.workLog.findMany({
            where: { employeeId: employee.id },
            orderBy: { date: 'desc' }
        });

        // Format work logs for frontend
        const formattedWorkLogs = workLogs.map((log) => ({
            id: log.id,
            date: log.date.toISOString().split('T')[0],
            title: log.title,
            description: log.description,
            hoursWorked: log.hoursWorked,
            projectName: log.projectName,
            tags: log.tags
        }));

        return NextResponse.json({ workLogs: formattedWorkLogs });

    } catch (error) {
        return handleError(error);
    }
}

// Add a new work log for the current user
export async function POST(req: Request) {
    try {
        const user = await getCurrentUser();

        if (!user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const body = await req.json();
        const { date, title, description, hoursWorked, projectName, tags } = body;

        if (!date || !title || !description || !hoursWorked) {
            return NextResponse.json({ error: 'Date, title, description, and hours worked are required' }, { status: 400 });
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

        // Create the work log
        const newWorkLog = await prisma.workLog.create({
            data: {
                employeeId: employee.id,
                date: new Date(date),
                title: title,
                description: description,
                hoursWorked: parseFloat(hoursWorked),
                projectName: projectName || null,
                tags: tags || []
            }
        });

        return NextResponse.json({
            success: true,
            workLog: {
                id: newWorkLog.id,
                date: newWorkLog.date.toISOString().split('T')[0],
                title: newWorkLog.title,
                description: newWorkLog.description,
                hoursWorked: newWorkLog.hoursWorked,
                projectName: newWorkLog.projectName,
                tags: newWorkLog.tags
            }
        });

    } catch (error) {
        return handleError(error);
    }
}

// Update a work log
export async function PUT(req: Request) {
    try {
        const user = await getCurrentUser();

        if (!user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const body = await req.json();
        const { id, title, description, hoursWorked, projectName, tags } = body;

        if (!id) {
            return NextResponse.json({ error: 'Work log ID is required' }, { status: 400 });
        }

        // Find the employee
        const employee = await prisma.employee.findFirst({
            where: { userId: user.id }
        });

        if (!employee) {
            return NextResponse.json({ error: 'Employee profile not found' }, { status: 404 });
        }

        // Check that this work log belongs to this employee
        const workLog = await prisma.workLog.findFirst({
            where: {
                id: id,
                employeeId: employee.id
            }
        });

        if (!workLog) {
            return NextResponse.json({ error: 'Work log not found' }, { status: 404 });
        }

        // Update the work log
        const updatedWorkLog = await prisma.workLog.update({
            where: { id: id },
            data: {
                title: title || workLog.title,
                description: description || workLog.description,
                hoursWorked: hoursWorked ? parseFloat(hoursWorked) : workLog.hoursWorked,
                projectName: projectName !== undefined ? projectName : workLog.projectName,
                tags: tags !== undefined ? tags : workLog.tags
            }
        });

        return NextResponse.json({
            success: true,
            workLog: {
                id: updatedWorkLog.id,
                date: updatedWorkLog.date.toISOString().split('T')[0],
                title: updatedWorkLog.title,
                description: updatedWorkLog.description,
                hoursWorked: updatedWorkLog.hoursWorked,
                projectName: updatedWorkLog.projectName,
                tags: updatedWorkLog.tags
            }
        });

    } catch (error) {
        return handleError(error);
    }
}

// Delete a work log
export async function DELETE(req: Request) {
    try {
        const user = await getCurrentUser();

        if (!user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { searchParams } = new URL(req.url);
        const workLogId = searchParams.get('id');

        if (!workLogId) {
            return NextResponse.json({ error: 'Work log ID is required' }, { status: 400 });
        }

        // Find the employee
        const employee = await prisma.employee.findFirst({
            where: { userId: user.id }
        });

        if (!employee) {
            return NextResponse.json({ error: 'Employee profile not found' }, { status: 404 });
        }

        // Check that this work log belongs to this employee
        const workLog = await prisma.workLog.findFirst({
            where: {
                id: workLogId,
                employeeId: employee.id
            }
        });

        if (!workLog) {
            return NextResponse.json({ error: 'Work log not found' }, { status: 404 });
        }

        // Delete the work log
        await prisma.workLog.delete({
            where: { id: workLogId }
        });

        return NextResponse.json({ success: true });

    } catch (error) {
        return handleError(error);
    }
}
