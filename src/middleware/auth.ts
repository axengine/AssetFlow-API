import { Request, Response, NextFunction } from 'express';
import { UserRole } from '@prisma/client';
import { verifyAccessToken } from '../utils/jwt';
import { prisma } from '../config/database';
import { JwtPayload } from '../types';
import { AppError } from '../utils/error';

// JWT 认证中间件
export async function authenticate(req: Request, _res: Response, next: NextFunction): Promise<void> {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new AppError('未提供访问令牌', 401);
    }

    const token = authHeader.substring(7);
    const payload = verifyAccessToken(token) as JwtPayload;

    // 验证用户是否存在且活跃
    const user = await prisma.user.findUnique({
      where: { id: payload.userId },
    });

    if (!user) {
      throw new AppError('用户不存在', 401);
    }

    if (user.status !== 'ACTIVE') {
      throw new AppError('账户已被禁用', 403);
    }

    req.user = user;
    next();
  } catch (error) {
    if (error instanceof AppError) {
      next(error);
    } else {
      next(new AppError('无效的访问令牌', 401));
    }
  }
}

// RBAC 权限检查中间件工厂
export function authorize(...allowedRoles: UserRole[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      next(new AppError('未授权访问', 401));
      return;
    }

    if (!allowedRoles.includes(req.user.role)) {
      next(new AppError('权限不足', 403));
      return;
    }

    next();
  };
}

// 可选认证中间件（用于某些公开接口但支持登录用户）
export async function optionalAuth(req: Request, _res: Response, next: NextFunction): Promise<void> {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      next();
      return;
    }

    const token = authHeader.substring(7);
    const payload = verifyAccessToken(token) as JwtPayload;

    const user = await prisma.user.findUnique({
      where: { id: payload.userId },
    });

    if (user && user.status === 'ACTIVE') {
      req.user = user;
    }

    next();
  } catch {
    // 可选认证失败不阻止请求
    next();
  }
}
