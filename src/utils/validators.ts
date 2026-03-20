import { z } from 'zod';
import { UserRole } from '@prisma/client';

// 用户相关验证
export const registerSchema = z.object({
  email: z.string().email('请输入有效的邮箱地址'),
  password: z.string().min(6, '密码至少需要6个字符').max(100, '密码过长'),
  name: z.string().min(1, '姓名不能为空').max(50, '姓名过长'),
  phone: z.string().optional(),
});

export const loginSchema = z.object({
  email: z.string().email('请输入有效的邮箱地址'),
  password: z.string().min(1, '密码不能为空'),
});

export const updateUserSchema = z.object({
  name: z.string().min(1, '姓名不能为空').max(50, '姓名过长').optional(),
  phone: z.string().optional(),
  role: z.nativeEnum(UserRole).optional(),
});

// 设备相关验证
export const createEquipmentSchema = z.object({
  name: z.string().min(1, '设备名称不能为空').max(100, '设备名称过长'),
  model: z.string().max(100, '型号过长').optional(),
  serialNumber: z.string().max(100, '序列号过长').optional(),
  location: z.string().max(200, '位置描述过长').optional(),
  description: z.string().max(1000, '描述过长').optional(),
});

export const updateEquipmentSchema = z.object({
  name: z.string().min(1, '设备名称不能为空').max(100, '设备名称过长').optional(),
  model: z.string().max(100, '型号过长').optional(),
  serialNumber: z.string().max(100, '序列号过长').optional(),
  location: z.string().max(200, '位置描述过长').optional(),
  description: z.string().max(1000, '描述过长').optional(),
});

// 工单相关验证
export const createWorkOrderSchema = z.object({
  title: z.string().min(1, '工单标题不能为空').max(200, '标题过长'),
  description: z.string().min(1, '工单描述不能为空').max(2000, '描述过长'),
  priority: z.number().int().min(1).max(5).default(1),
  equipmentId: z.string().uuid('请选择有效的设备'),
});

export const updateWorkOrderSchema = z.object({
  title: z.string().min(1, '工单标题不能为空').max(200, '标题过长').optional(),
  description: z.string().min(1, '工单描述不能为空').max(2000, '描述过长').optional(),
  priority: z.number().int().min(1).max(5).optional(),
});

export const assignWorkOrderSchema = z.object({
  assigneeId: z.string().uuid('请选择有效的技术员'),
});

export const updateWorkOrderStatusSchema = z.object({
  status: z.enum(['PENDING', 'ASSIGNED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED']),
});

// 分页验证
export const paginationSchema = z.object({
  page: z.string().optional().transform((val) => parseInt(val || '1', 10)),
  limit: z.string().optional().transform((val) => parseInt(val || '10', 10)),
  sortBy: z.string().optional(),
  sortOrder: z.enum(['asc', 'desc']).optional(),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type CreateEquipmentInput = z.infer<typeof createEquipmentSchema>;
export type CreateWorkOrderInput = z.infer<typeof createWorkOrderSchema>;
