import { z } from 'zod';

export const createCollectionSchema = z.object({
  customerName: z.string().trim().min(1, 'Customer name is required').max(150),
  amount: z.coerce.number().positive('Amount must be greater than 0'),
  paymentMode: z.enum(['cash', 'upi', 'bank_transfer', 'cheque']),
  referenceNumber: z.string().trim().max(100).optional().default(''),
  remarks: z.string().trim().max(500).optional().default(''),
});

export const listCollectionsQuerySchema = z.object({
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  employeeId: z.string().optional(),
  customerName: z.string().trim().optional(),
  paymentMode: z.enum(['cash', 'upi', 'bank_transfer', 'cheque', 'all']).optional().default('all'),
  page: z.coerce.number().int().min(1).optional().default(1),
  limit: z.coerce.number().int().min(1).max(100).optional().default(20),
});
