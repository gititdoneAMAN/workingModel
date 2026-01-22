import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getCurrentUser, handleError } from '@/lib/api-utils';
import { certifications as certificationsData } from '@/data/certifications';

// Helper to calculate certification status
function getCertificationStatus(expiryDate: Date): 'active' | 'expiring_soon' | 'expired' {
    const today = new Date();
    const daysUntilExpiry = Math.ceil((expiryDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

    if (daysUntilExpiry < 0) return 'expired';
    if (daysUntilExpiry <= 60) return 'expiring_soon';
    return 'active';
}

// Add a new certification to the current user's profile
export async function POST(req: Request) {
    try {
        const user = await getCurrentUser();

        if (!user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const body = await req.json();
        const { certificationId, issueDate, expiryDate, credentialId } = body;

        if (!certificationId || !issueDate || !expiryDate) {
            return NextResponse.json({ error: 'Certification ID, issue date, and expiry date are required' }, { status: 400 });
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

        // Handle both frontend data IDs (cert-1, cert-2) and actual database IDs
        let dbCertId = certificationId;
        
        // If certificationId looks like a frontend data ID (cert-X), look up by name
        if (certificationId.startsWith('cert-')) {
            const frontendCert = certificationsData.find(c => c.id === certificationId);
            if (frontendCert) {
                // Find the database certification by name and provider
                const dbCert = await prisma.certification.findFirst({
                    where: { 
                        name: frontendCert.name,
                        provider: frontendCert.provider
                    }
                });
                if (dbCert) {
                    dbCertId = dbCert.id;
                } else {
                    // Create the certification if it doesn't exist
                    const newCert = await prisma.certification.create({
                        data: {
                            name: frontendCert.name,
                            provider: frontendCert.provider,
                            category: frontendCert.category
                        }
                    });
                    dbCertId = newCert.id;
                }
            } else {
                return NextResponse.json({ error: 'Certification not found' }, { status: 404 });
            }
        }

        // Parse dates
        const issueDateParsed = new Date(issueDate);
        const expiryDateParsed = new Date(expiryDate);

        // Calculate status
        const status = getCertificationStatus(expiryDateParsed);

        // Add the certification
        const newEmployeeCert = await prisma.employeeCertification.create({
            data: {
                employeeId: employee.id,
                certificationId: dbCertId,
                issueDate: issueDateParsed,
                expiryDate: expiryDateParsed,
                credentialId: credentialId || null,
                status: status
            },
            include: {
                certification: true
            }
        });

        return NextResponse.json({
            success: true,
            certification: {
                id: newEmployeeCert.id,
                certificationId: newEmployeeCert.certificationId,
                certificationName: newEmployeeCert.certification.name,
                provider: newEmployeeCert.certification.provider,
                issueDate: newEmployeeCert.issueDate,
                expiryDate: newEmployeeCert.expiryDate,
                credentialId: newEmployeeCert.credentialId,
                status: newEmployeeCert.status
            }
        });

    } catch (error) {
        return handleError(error);
    }
}

// Delete a certification from the current user's profile
export async function DELETE(req: Request) {
    try {
        const user = await getCurrentUser();

        if (!user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { searchParams } = new URL(req.url);
        const employeeCertId = searchParams.get('id');

        if (!employeeCertId) {
            return NextResponse.json({ error: 'Employee certification ID is required' }, { status: 400 });
        }

        // Find the employee
        const employee = await prisma.employee.findFirst({
            where: { userId: user.id }
        });

        if (!employee) {
            return NextResponse.json({ error: 'Employee profile not found' }, { status: 404 });
        }

        // Check that this certification belongs to this employee
        const employeeCert = await prisma.employeeCertification.findFirst({
            where: {
                id: employeeCertId,
                employeeId: employee.id
            }
        });

        if (!employeeCert) {
            return NextResponse.json({ error: 'Certification not found' }, { status: 404 });
        }

        // Delete the certification
        await prisma.employeeCertification.delete({
            where: { id: employeeCertId }
        });

        return NextResponse.json({ success: true });

    } catch (error) {
        return handleError(error);
    }
}
