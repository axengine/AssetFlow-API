import { z } from 'zod';
import { EquipmentStatus } from '../models/enums';

export const createEquipmentSchema = z.object({
  body: z.object({
    equipmentCode: z.string().min(1).max(50),
    name: z.string().min(1).max(100),
    description: z.string().optional(),
    location: z.string().max(100).optional(),
    status: z.nativeEnum(EquipmentStatus).optional(),
    lastMaintenanceDate: z.coerce.date().optional(),
    nextMaintenanceDate: z.coerce.date().optional(),
  }),
});

export const updateEquipmentSchema = z.object({
  params: z.object({
    id: z.string().uuid(),
  }),
  body: z.object({
    equipmentCode: z.string().min(1).max(50).optional(),
    name: z.string().min(1).max(100).optional(),
    description: z.string().optional(),
    location: z.string().max(100).optional(),
    status: z.nativeEnum(EquipmentStatus).optional(),
    lastMaintenanceDate: z.coerce.date().optional(),
    nextMaintenanceDate: z.coerce.date().optional(),
  }),
});

export const getEquipmentSchema = z.object({
  params: z.object({
    id: z.string().uuid(),
  }),
});

export type CreateEquipmentInput = z.infer<typeof createEquipmentSchema>['body'];
export type UpdateEquipmentInput = z.infer<typeof updateEquipmentSchema>['body'];
export type GetEquipmentInput = z.infer<typeof getEquipmentSchema>['params'];