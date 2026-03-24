import { z } from 'zod';
import { EquipmentStatus } from '../types';

export const createEquipmentSchema = z.object({
  name: z
    .string()
    .min(1, 'Equipment name is required')
    .max(200, 'Name must not exceed 200 characters'),
  serialNumber: z
    .string()
    .min(1, 'Serial number is required')
    .max(100, 'Serial number must not exceed 100 characters'),
  category: z
    .string()
    .min(1, 'Category is required')
    .max(100, 'Category must not exceed 100 characters'),
  location: z
    .string()
    .min(1, 'Location is required')
    .max(200, 'Location must not exceed 200 characters'),
  purchaseDate: z.string().optional().transform((val) => val ? new Date(val) : undefined),
  warrantyExpiry: z.string().optional().transform((val) => val ? new Date(val) : undefined),
  specifications: z.record(z.unknown()).optional(),
});

export const updateEquipmentSchema = z.object({
  name: z
    .string()
    .min(1, 'Equipment name is required')
    .max(200, 'Name must not exceed 200 characters')
    .optional(),
  category: z
    .string()
    .min(1, 'Category is required')
    .max(100, 'Category must not exceed 100 characters')
    .optional(),
  location: z
    .string()
    .min(1, 'Location is required')
    .max(200, 'Location must not exceed 200 characters')
    .optional(),
  status: z
    .nativeEnum(EquipmentStatus)
    .optional(),
  purchaseDate: z.string().optional().transform((val) => val ? new Date(val) : undefined),
  warrantyExpiry: z.string().optional().transform((val) => val ? new Date(val) : undefined),
  lastMaintenanceDate: z.string().optional().transform((val) => val ? new Date(val) : undefined),
  specifications: z.record(z.unknown()).optional(),
});

export const equipmentQuerySchema = z.object({
  page: z.string().optional().transform((val) => parseInt(val || '1', 10)),
  limit: z.string().optional().transform((val) => parseInt(val || '10', 10)),
  status: z.nativeEnum(EquipmentStatus).optional(),
  category: z.string().optional(),
  search: z.string().optional(),
});

export type CreateEquipmentInput = z.infer<typeof createEquipmentSchema>;
export type UpdateEquipmentInput = z.infer<typeof updateEquipmentSchema>;
export type EquipmentQueryInput = z.infer<typeof equipmentQuerySchema>;
