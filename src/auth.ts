import NextAuth from "next-auth"
import { PrismaAdapter } from "@auth/prisma-adapter"
import Keycloak from "next-auth/providers/keycloak"
import { prisma } from "@/lib/db"

// Extract role from Keycloak token/profile
// Keycloak can send roles in various claim formats depending on configuration
function extractRoleFromToken(tokenOrProfile: any): 'employee' | 'manager' {
    console.log('[Auth] Extracting role from token:', JSON.stringify(tokenOrProfile, null, 2));
    
    // 1. Check for custom 'role' claim (singular - user-defined attribute in Keycloak)
    if (tokenOrProfile?.role) {
        const role = String(tokenOrProfile.role).toLowerCase();
        if (role === 'manager' || role === 'admin') {
            console.log('[Auth] Found manager role in custom "role" claim');
            return 'manager';
        }
    }
    
    // 2. Check for custom 'roles' claim (array - user-defined mapper in Keycloak)
    if (Array.isArray(tokenOrProfile?.roles)) {
        if (tokenOrProfile.roles.some((r: string) => 
            String(r).toLowerCase() === 'manager' || String(r).toLowerCase() === 'admin'
        )) {
            console.log('[Auth] Found manager role in custom "roles" claim');
            return 'manager';
        }
    }
    
    // 3. Check realm roles (realm_access.roles)
    const realmRoles = tokenOrProfile?.realm_access?.roles || [];
    if (realmRoles.some((r: string) => String(r).toLowerCase() === 'manager' || String(r).toLowerCase() === 'admin')) {
        console.log('[Auth] Found manager role in realm_access.roles');
        return 'manager';
    }
    
    // 4. Check client/resource roles (resource_access.{clientId}.roles)
    const clientId = process.env.AUTH_KEYCLOAK_ID || 'internal-talent-client';
    const clientRoles = tokenOrProfile?.resource_access?.[clientId]?.roles || [];
    if (clientRoles.some((r: string) => String(r).toLowerCase() === 'manager' || String(r).toLowerCase() === 'admin')) {
        console.log('[Auth] Found manager role in resource_access.' + clientId + '.roles');
        return 'manager';
    }
    
    // 5. Check groups claim (some Keycloak setups use groups)
    const groups = tokenOrProfile?.groups || [];
    if (groups.some((g: string) => String(g).toLowerCase().includes('manager') || String(g).toLowerCase().includes('admin'))) {
        console.log('[Auth] Found manager role in groups');
        return 'manager';
    }
    
    console.log('[Auth] No manager role found, defaulting to employee');
    return 'employee';
}

export const { handlers, auth, signIn, signOut } = NextAuth({
    adapter: PrismaAdapter(prisma),
    providers: [
        Keycloak({
            clientId: process.env.AUTH_KEYCLOAK_ID,
            clientSecret: process.env.AUTH_KEYCLOAK_SECRET,
            issuer: process.env.AUTH_KEYCLOAK_ISSUER,
            // Request additional scopes to get roles
            authorization: {
                params: {
                    scope: "openid email profile roles",
                },
            },
            profile(profile) {
                // Extract role from Keycloak profile
                const role = extractRoleFromToken(profile);
                console.log('[Auth] Profile callback - extracted role:', role);
                return {
                    id: profile.sub,
                    name: profile.name ?? profile.preferred_username,
                    email: profile.email,
                    image: profile.picture,
                    role: role,
                };
            },
        }),
    ],
    session: {
        strategy: "jwt",
    },
    events: {
        // This event fires after a successful sign-in
        async signIn({ user, account, profile }) {
            if (profile && user?.id) {
                const role = extractRoleFromToken(profile);
                console.log('[Auth] SignIn event - updating user role to:', role);
                
                try {
                    // Update user role
                    await prisma.user.update({
                        where: { id: user.id },
                        data: { role: role },
                    });
                    console.log('[Auth] SignIn event - successfully updated user role');

                    // Check if employee record exists, create if not
                    const existingEmployee = await prisma.employee.findFirst({
                        where: { userId: user.id }
                    });

                    if (!existingEmployee) {
                        // Create employee record for the new user
                        await prisma.employee.create({
                            data: {
                                userId: user.id,
                                department: 'Unassigned',
                                title: role === 'manager' ? 'Manager' : 'Employee',
                                joinDate: new Date(),
                                yearsOfExperience: 0,
                            }
                        });
                        console.log('[Auth] SignIn event - created employee record for new user');
                    }
                } catch (e) {
                    console.log('[Auth] SignIn event - error:', e);
                }
            }
        },
    },
    callbacks: {
        async session({ session, token }) {
            if (session.user && token.sub) {
                session.user.id = token.sub;
            }
            if (token.role && session.user) {
                (session.user as any).role = token.role;
            }
            // Pass id_token to session for logout
            if (token.id_token) {
                (session as any).id_token = token.id_token;
            }
            console.log('[Auth] Session callback - role:', token.role);
            return session;
        },
        async jwt({ token, user, account, profile }) {
            // Store the id_token from the provider for logout
            if (account) {
                token.id_token = account.id_token;
                
                // Extract role from Keycloak profile if available
                if (profile) {
                    const keycloakRole = extractRoleFromToken(profile);
                    token.role = keycloakRole;
                    console.log('[Auth] JWT callback - extracted role from profile:', keycloakRole);
                }
            }
            
            if (user) {
                token.sub = user.id;
                // If role is already set from profile, keep it
                // Otherwise, check the user object from the profile callback
                if (!token.role && (user as any).role) {
                    token.role = (user as any).role;
                    console.log('[Auth] JWT callback - got role from user object:', (user as any).role);
                }
                // Last resort: get from database (which should now have the correct role)
                if (!token.role) {
                    const dbUser = await prisma.user.findUnique({
                        where: { id: user.id },
                        select: { role: true },
                    });
                    if (dbUser) {
                        token.role = dbUser.role;
                        console.log('[Auth] JWT callback - got role from database:', dbUser.role);
                    }
                }
            }
            return token;
        },
    },
    pages: {
        signIn: '/login',
    },
    debug: process.env.NODE_ENV === 'development',
})


