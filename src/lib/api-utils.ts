import { NextResponse } from 'next/server';
import { ZodError } from 'zod';
import { auth } from '@/auth';

export async function getCurrentUser() {
    const session = await auth();
    return session?.user;
}

export async function requireAuth(role?: 'employee' | 'manager') {
    const user = await getCurrentUser();

    if (!user) {
        throw new Error('Unauthorized');
    }

    if (role && (user as any).role !== role) {
        throw new Error('Forbidden');
    }

    return user;
}

export function handleError(error: unknown) {
    console.error('API Error:', error);

    if (error instanceof ZodError) {
        return NextResponse.json({
            error: 'Validation Error',
            details: (error as any).errors
        }, { status: 400 });
    }

    if (error instanceof Error) {
        if (error.message === 'Unauthorized') {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }
        if (error.message === 'Forbidden') {
            return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
        }
        return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
}
