import { auth } from "@/auth"
import { NextResponse } from "next/server"

export default auth((req) => {
    const { nextUrl } = req;
    const isLoggedIn = !!req.auth;
    const isAuthRoute = nextUrl.pathname.startsWith('/api/auth');
    const isLoginPage = nextUrl.pathname === '/login';
    const isEmployeeRoute = nextUrl.pathname.startsWith('/employee');
    const isManagerRoute = nextUrl.pathname.startsWith('/manager');

    if (isAuthRoute) {
        return undefined;
    }

    if (isLoginPage) {
        if (isLoggedIn) {
            const role = (req.auth?.user as any)?.role;
            if (role === 'manager') {
                return NextResponse.redirect(new URL('/manager/dashboard', nextUrl));
            }
            return NextResponse.redirect(new URL('/employee/dashboard', nextUrl));
        }
        return undefined;
    }

    if (!isLoggedIn && (isEmployeeRoute || isManagerRoute)) {
        return NextResponse.redirect(new URL('/login', nextUrl));
    }

    if (isLoggedIn) {
        const role = (req.auth?.user as any)?.role;
        if (isManagerRoute && role !== 'manager') {
            return NextResponse.redirect(new URL('/employee/dashboard', nextUrl));
        }
    }

    return undefined;
})

export const config = {
    matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
}
