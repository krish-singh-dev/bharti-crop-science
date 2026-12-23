import { z } from 'zod';

export const markAttendanceSchema = z.object({
  status: z.enum(['present', 'absent']),
});

export const correctAttendanceSchema = z.object({
  status: z.enum(['present', 'absent']),
  reason: z.string().trim().min(3, 'Correction reason is required (min 3 characters)').max(500),
});

export const approveAttendanceSchema = z.object({
  approvalStatus: z.enum(['approved', 'rejected']),
  reason: z.string().trim().max(500).optional().default(''),
});

export const listAttendanceQuerySchema = z.object({
  businessDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  employeeId: z.string().optional(),
  status: z.enum(['present', 'absent', 'all']).optional().default('all'),
  page: z.coerce.number().int().min(1).optional().default(1),
  limit: z.coerce.number().int().min(1).max(100).optional().default(20),
});
