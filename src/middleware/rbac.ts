import { Response, NextFunction } from 'express';
import { UserRole } from '@prisma/client';
import { AuthenticatedRequest } from '../types';
import { ForbiddenError, UnauthorizedError } from '../utils/errors';

export const requireRole = (...roles: UserRole[]) => {
  return (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ): void => {
    if (!req.user) {
      next(new UnauthorizedError('请先登录'));
      return;
    }

    if (!roles.includes(req.user.role)) {
      next(new ForbiddenError('您没有权限执行此操作'));
      return;
    }

    next();
  };
};

export const requireAdmin = requireRole(UserRole.ADMIN);
export const requireTechnician = requireRole(UserRole.TECHNICIAN, UserRole.ADMIN);
export const requireRequester = requireRole(UserRole.REQUESTER, UserRole.TECHNICIAN, UserRole.ADMIN);

// 资源所有权检查中间件
export const requireOwnershipOrAdmin = (
  getResourceOwnerId: (req: AuthenticatedRequest) => Promise<string | null>
) => {
  return async (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    if (!req.user) {
      next(new UnauthorizedError('请先登录'));
      return;
    }

    // 管理员可以访问所有资源
    if (req.user.role === UserRole.ADMIN) {
      next();
      return;
    }

    try {
      const ownerId = await getResourceOwnerId(req);
      
      if (!ownerId || ownerId !== req.user.id) {
        next(new ForbiddenError('您没有权限访问此资源'));
        return;
      }

      next();
    } catch (error) {
      next(error);
    }
  };
};
