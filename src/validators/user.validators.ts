import { z } from 'zod';
import { UserRole } from '../models/enums';

export const createUserSchema = z.object({
  body: z.object({
    username: z.string().min(3).max(50),
    email: z.string().email().max(100),
    password: z.string().min(6).max(50),
    firstName: z.string().min(1).max(50),
    lastName: z.string().min(1).max(50),
    role: z.nativeEnum(UserRole),
    isActive: z.boolean().optional(),
  }),
});

export const updateUserSchema = z.object({
  params: z.object({
    id: z.string().uuid(),
  }),
  body: z.object({
    username: z.string().min(3).max(50).optional(),
    email: z.string().email().max(100).optional(),
    firstName: z.string().min(1).max(50).optional(),
    lastName: z.string().min(1).max(50).optional(),
    role: z.nativeEnum(UserRole).optional(),
    isActive: z.boolean().optional(),
  }),
});

export const getUserSchema = z.object({
  params: z.object({
    id: z.string().uuid(),
  }),
});

export type CreateUserInput = z.infer<typeof createUserSchema>['body'];
export type UpdateUserInput = z.infer<typeof updateUserSchema>['body'];
export type GetUserInput = z.infer<typeof getUserSchema>['params'];