import { Request } from 'express';
import { User, UserRole } from '@prisma/client';

// 扩展 Express Request 类型
declare global {
  namespace Express {
    interface Request {
      user?: User;
    }
  }
}

// JWT Payload
export interface JwtPayload {
  userId: string;
  email: string;
  role: UserRole;
  iat?: number;
  exp?: number;
}

// API 响应格式
export interface ApiResponse<T = unknown> {
  success: boolean;
  message: string;
  data?: T;
  meta?: {
    page?: number;
    limit?: number;
    total?: number;
    totalPages?: number;
  };
  errors?: Record<string, string[]>;
}

// 分页参数
export interface PaginationParams {
  page: number;
  limit: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

// 分页元数据
export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

// 认证请求体
export interface RegisterRequest {
  email: string;
  password: string;
  name: string;
  phone?: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

// 工单状态流转
export type WorkOrderStatusTransition = {
  from: string;
  to: string;
  allowedRoles: UserRole[];
};

// 操作日志
export interface OperationLogData {
  action: string;
  resource: string;
  resourceId?: string;
  details?: Record<string, unknown>;
}
