import { z } from 'zod';

export const createEmployeeSchema = z.object({
  employeeId: z.string().trim().min(2, 'Employee ID is required').max(30),
  name: z.string().trim().min(2, 'Name is required').max(120),
  email: z.string().trim().email('Invalid email').optional().or(z.literal('')),
  phone: z.string().trim().max(20).optional().or(z.literal('')),
  department: z.string().trim().max(80).optional().or(z.literal('')),
  password: z.string().min(8, 'Password must be at least 8 characters').max(128),
  role: z.enum(['employee', 'admin']).optional().default('employee'),
});

export const updateEmployeeSchema = z.object({
  name: z.string().trim().min(2).max(120).optional(),
  email: z.string().trim().email('Invalid email').optional().or(z.literal('')),
  phone: z.string().trim().max(20).optional().or(z.literal('')),
  department: z.string().trim().max(80).optional().or(z.literal('')),
  password: z.string().min(8).max(128).optional().or(z.literal('')),
});

export const updateEmployeeStatusSchema = z.object({
  isActive: z.boolean(),
});

export const listEmployeesQuerySchema = z.object({
  search: z.string().trim().optional(),
  isActive: z.enum(['true', 'false', 'all']).optional().default('all'),
  role: z.enum(['employee', 'admin', 'all']).optional().default('employee'),
  page: z.coerce.number().int().min(1).optional().default(1),
  limit: z.coerce.number().int().min(1).max(100).optional().default(20),
});
