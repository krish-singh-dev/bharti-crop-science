import { z } from 'zod';

export const orderItemSchema = z.object({
  productName: z.string().trim().min(1, 'Product name is required').max(150),
  quantity: z.coerce.number().positive('Quantity must be greater than 0'),
  unit: z.string().trim().max(30).optional().default('unit'),
  unitPrice: z.coerce.number().min(0, 'Unit price cannot be negative'),
});

export const createOrderSchema = z.object({
  customerName: z.string().trim().min(1, 'Customer name is required').max(150),
  customerPhone: z.string().trim().max(20).optional().default(''),
  customerAddress: z.string().trim().max(300).optional().default(''),
  items: z.array(orderItemSchema).min(1, 'At least one product item is required'),
  remarks: z.string().trim().max(500).optional().default(''),
});

export const listOrdersQuerySchema = z.object({
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  employeeId: z.string().optional(),
  customerName: z.string().trim().optional(),
  productName: z.string().trim().optional(),
  page: z.coerce.number().int().min(1).optional().default(1),
  limit: z.coerce.number().int().min(1).max(100).optional().default(20),
});
