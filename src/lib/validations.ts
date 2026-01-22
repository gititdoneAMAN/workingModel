import { z } from 'zod';

export const employeeProfileSchema = z.object({
    title: z.string().optional(),
    department: z.string().optional(),
    yearsOfExperience: z.number().min(0).optional(),
    phone: z.string().optional(),
    location: z.string().optional(),
    bio: z.string().optional(),
    currentProject: z.string().optional(),
});

export const workLogSchema = z.object({
    date: z.union([z.string(), z.date()]).transform((val) => new Date(val)),
    title: z.string().min(1),
    description: z.string().min(1),
    hoursWorked: z.number().min(0.1).max(24),
    projectName: z.string().optional(),
    tags: z.array(z.string()).optional(),
});

export const skillSchema = z.object({
    skillId: z.string(),
    proficiencyLevel: z.string(), // z.enum if we want strict validation matching the list
    yearsOfExperience: z.number().min(0),
});

export const certificationSchema = z.object({
    certificationId: z.string(),
    issueDate: z.union([z.string(), z.date()]).transform((val) => new Date(val)),
    expiryDate: z.union([z.string(), z.date()]).transform((val) => new Date(val)),
    credentialId: z.string().optional(),
    status: z.string(), // z.enum(['active', 'expiring_soon', 'expired'])
});
