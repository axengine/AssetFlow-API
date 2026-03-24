import { z } from 'zod';
import { WorkOrderStatus } from '../types';

export const createWorkOrderSchema = z.object({
  equipmentId: z.string().uuid('Invalid equipment ID'),
  title: z
    .string()
    .min(1, 'Title is required')
    .max(200, 'Title must not exceed 200 characters'),
  description: z
    .string()
    .min(1, 'Description is required'),
  priority: z.enum(['low', 'medium', 'high', 'urgent']).default('medium'),
  faultType: z
    .string()
    .min(1, 'Fault type is required')
    .max(100, 'Fault type must not exceed 100 characters'),
});

export const updateWorkOrderSchema = z.object({
  title: z
    .string()
    .min(1, 'Title is required')
    .max(200, 'Title must not exceed 200 characters')
    .optional(),
  description: z.string().min(1, 'Description is required').optional(),
  priority: z.enum(['low', 'medium', 'high', 'urgent']).optional(),
  faultType: z
    .string()
    .min(1, 'Fault type is required')
    .max(100, 'Fault type must not exceed 100 characters')
    .optional(),
});

export const assignWorkOrderSchema = z.object({
  technicianId: z.string().uuid('Invalid technician ID'),
});

export const updateStatusSchema = z.object({
  status: z.nativeEnum(WorkOrderStatus),
  resolutionNotes: z.string().optional(),
});

export const workOrderQuerySchema = z.object({
  page: z.string().optional().transform((val) => parseInt(val || '1', 10)),
  limit: z.string().optional().transform((val) => parseInt(val || '10', 10)),
  status: z.nativeEnum(WorkOrderStatus).optional(),
  priority: z.enum(['low', 'medium', 'high', 'urgent']).optional(),
  applicantId: z.string().uuid().optional(),
  technicianId: z.string().uuid().optional(),
  equipmentId: z.string().uuid().optional(),
});

export type CreateWorkOrderInput = z.infer<typeof createWorkOrderSchema>;
export type UpdateWorkOrderInput = z.infer<typeof updateWorkOrderSchema>;
export type AssignWorkOrderInput = z.infer<typeof assignWorkOrderSchema>;
export type UpdateStatusInput = z.infer<typeof updateStatusSchema>;
export type WorkOrderQueryInput = z.infer<typeof workOrderQuerySchema>;
