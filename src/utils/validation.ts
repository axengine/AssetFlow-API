import { z } from 'zod';
import { UserRole, EquipmentType, EquipmentStatus, WorkOrderStatus, Priority } from '@prisma/client';

// 用户验证模式
export const registerSchema = z.object({
  email: z.string().email('请输入有效的邮箱地址'),
  password: z.string().min(6, '密码至少需要6个字符').max(100, '密码过长'),
  name: z.string().min(2, '姓名至少需要2个字符').max(50, '姓名过长'),
  phone: z.string().regex(/^1[3-9]\d{9}$/, '请输入有效的手机号码').optional(),
});

export const loginSchema = z.object({
  email: z.string().email('请输入有效的邮箱地址'),
  password: z.string().min(1, '请输入密码'),
});

export const updateUserSchema = z.object({
  name: z.string().min(2, '姓名至少需要2个字符').max(50, '姓名过长').optional(),
  phone: z.string().regex(/^1[3-9]\d{9}$/, '请输入有效的手机号码').optional(),
  role: z.nativeEnum(UserRole).optional(),
});

// 设备验证模式
export const createEquipmentSchema = z.object({
  name: z.string().min(1, '设备名称不能为空').max(100, '设备名称过长'),
  type: z.nativeEnum(EquipmentType),
  model: z.string().max(100, '型号过长').optional(),
  serialNumber: z.string().max(100, '序列号过长').optional(),
  location: z.string().max(200, '位置描述过长').optional(),
  purchaseDate: z.string().datetime().optional(),
  warrantyExpiry: z.string().datetime().optional(),
  description: z.string().max(1000, '描述过长').optional(),
});

export const updateEquipmentSchema = createEquipmentSchema.partial();

// 工单验证模式
export const createWorkOrderSchema = z.object({
  title: z.string().min(1, '工单标题不能为空').max(200, '标题过长'),
  description: z.string().min(1, '问题描述不能为空').max(2000, '描述过长'),
  priority: z.nativeEnum(Priority).default('MEDIUM'),
  equipmentId: z.string().uuid('请选择有效的设备'),
});

export const updateWorkOrderSchema = z.object({
  title: z.string().min(1, '工单标题不能为空').max(200, '标题过长').optional(),
  description: z.string().min(1, '问题描述不能为空').max(2000, '描述过长').optional(),
  priority: z.nativeEnum(Priority).optional(),
});

export const assignWorkOrderSchema = z.object({
  technicianId: z.string().uuid('请选择有效的技术员'),
});

export const completeWorkOrderSchema = z.object({
  solution: z.string().min(1, '解决方案不能为空').max(2000, '解决方案过长'),
  cost: z.number().min(0, '成本不能为负数').optional(),
});

export const updateWorkOrderStatusSchema = z.object({
  status: z.nativeEnum(WorkOrderStatus),
});

// 分页验证模式
export const paginationSchema = z.object({
  page: z.string().regex(/^\d+$/).transform(Number).default('1'),
  limit: z.string().regex(/^\d+$/).transform(Number).default('10'),
  sortBy: z.string().optional(),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
});

// ID 参数验证
export const idParamSchema = z.object({
  id: z.string().uuid('无效的ID格式'),
});
