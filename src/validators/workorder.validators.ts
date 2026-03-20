import { z } from 'zod';
import { WorkOrderStatus } from '../models/enums';

export const createWorkOrderSchema = z.object({
  body: z.object({
    title: z.string().min(1).max(200),
    description: z.string().min(1),
    equipmentId: z.string().uuid(),
  }),
});

export const updateWorkOrderSchema = z.object({
  params: z.object({
    id: z.string().uuid(),
  }),
  body: z.object({
    title: z.string().min(1).max(200).optional(),
    description: z.string().min(1).optional(),
    status: z.nativeEnum(WorkOrderStatus).optional(),
    repairNotes: z.string().optional(),
    technicianId: z.string().uuid().optional(),
  }),
});

export const getWorkOrderSchema = z.object({
  params: z.object({
    id: z.string().uuid(),
  }),
});

export const assignWorkOrderSchema = z.object({
  params: z.object({
    id: z.string().uuid(),
  }),
  body: z.object({
    technicianId: z.string().uuid(),
  }),
});

export const completeWorkOrderSchema = z.object({
  params: z.object({
    id: z.string().uuid(),
  }),
  body: z.object({
    repairNotes: z.string().optional(),
  }),
});

export type CreateWorkOrderInput = z.infer<typeof createWorkOrderSchema>['body'];
export type UpdateWorkOrderInput = z.infer<typeof updateWorkOrderSchema>['body'];
export type GetWorkOrderInput = z.infer<typeof getWorkOrderSchema>['params'];
export type AssignWorkOrderInput = z.infer<typeof assignWorkOrderSchema>['body'];
export type CompleteWorkOrderInput = z.infer<typeof completeWorkOrderSchema>['body'];