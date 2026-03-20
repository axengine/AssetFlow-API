import { z } from 'zod';
import { UserRole, WorkOrderStatus, DeviceStatus } from '../types';

export const registerSchema = z.object({
  email: z.string().email('Invalid email format'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  name: z.string().min(2, 'Name must be at least 2 characters'),
  phone: z.string().optional(),
  role: z.nativeEnum(UserRole).optional(),
});

export const loginSchema = z.object({
  email: z.string().email('Invalid email format'),
  password: z.string().min(1, 'Password is required'),
});

export const createUserSchema = z.object({
  email: z.string().email('Invalid email format'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  name: z.string().min(2, 'Name must be at least 2 characters'),
  phone: z.string().optional(),
  role: z.nativeEnum(UserRole),
  isActive: z.boolean().optional(),
});

export const updateUserSchema = z.object({
  email: z.string().email('Invalid email format').optional(),
  name: z.string().min(2, 'Name must be at least 2 characters').optional(),
  phone: z.string().optional(),
  role: z.nativeEnum(UserRole).optional(),
  isActive: z.boolean().optional(),
});

export const createDeviceSchema = z.object({
  deviceCode: z.string().min(1, 'Device code is required'),
  name: z.string().min(1, 'Device name is required'),
  category: z.string().optional(),
  location: z.string().optional(),
  status: z.nativeEnum(DeviceStatus).optional(),
  description: z.string().optional(),
});

export const updateDeviceSchema = z.object({
  deviceCode: z.string().min(1, 'Device code is required').optional(),
  name: z.string().min(1, 'Device name is required').optional(),
  category: z.string().optional(),
  location: z.string().optional(),
  status: z.nativeEnum(DeviceStatus).optional(),
  description: z.string().optional(),
  lastMaintenanceDate: z.coerce.date().optional(),
});

export const createWorkOrderSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  description: z.string().min(1, 'Description is required'),
  deviceId: z.string().uuid('Invalid device ID'),
  priority: z.string().optional(),
});

export const updateWorkOrderSchema = z.object({
  title: z.string().min(1, 'Title is required').optional(),
  description: z.string().min(1, 'Description is required').optional(),
  status: z.nativeEnum(WorkOrderStatus).optional(),
  priority: z.string().optional(),
  repairNotes: z.string().optional(),
  technicianId: z.string().uuid('Invalid technician ID').optional(),
});

export const assignWorkOrderSchema = z.object({
  technicianId: z.string().uuid('Invalid technician ID'),
});

export const completeWorkOrderSchema = z.object({
  repairNotes: z.string().min(1, 'Repair notes are required'),
});

export const paginationSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
});

export const validate = <T>(schema: z.ZodSchema<T>) => {
  return (data: any): { valid: boolean; data?: T; errors?: string[] } => {
    const result = schema.safeParse(data);
    if (!result.success) {
      const errors = result.error.issues.map(
        (issue) => `${issue.path.join('.')}: ${issue.message}`
      );
      return { valid: false, errors };
    }
    return { valid: true, data: result.data };
  };
};
