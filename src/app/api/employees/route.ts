import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { requireAuth, getCurrentUser, handleError } from '@/lib/api-utils';
import { employeeProfileSchema } from '@/lib/validations';

export async function GET(req: NextRequest) {
    try {
        await requireAuth('manager');
        const currentUser = await getCurrentUser();

        // Pagination
        const searchParams = req.nextUrl.searchParams;
        const page = parseInt(searchParams.get('page') || '1');
        const limit = parseInt(searchParams.get('limit') || '10');
        const department = searchParams.get('department');

        const skip = (page - 1) * limit;

        const where: any = {};
        if (department) {
            where.department = department;
        }

        // Exclude the current manager from the list
        if (currentUser?.id) {
            where.userId = { not: currentUser.id };
        }

        const [employees, total] = await Promise.all([
            prisma.employee.findMany({
                where,
                skip,
                take: limit,
                orderBy: {
                    user: {
                        name: 'asc'
                    }
                },
                include: {
                    user: true,
                    skills: { include: { skill: true } },
                    certifications: { include: { certification: true } }
                }
            }),
            prisma.employee.count({ where })
        ]);

        // Flatten for response to match previous interface if needed, or return detailed structure
        // Frontend expects flattened "name", "email" etc.
        const flattened = employees.map((emp: any) => ({
            ...emp,
            name: emp.user.name,
            email: emp.user.email,
            avatar: emp.user.image,
        }));

        return NextResponse.json({
            data: flattened,
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit)
        });

    } catch (error) {
        return handleError(error);
    }
}

// Implement POST if needed for creating employees manually
