import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../types/express';
import { ForbiddenError, UnauthorizedError } from '../utils/errors';
import { UserRole } from '../types';

export const requireRoles = (...allowedRoles: UserRole[]) => {
  return (req: AuthenticatedRequest, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      return next(new UnauthorizedError('Authentication required'));
    }

    if (!allowedRoles.includes(req.user.role as UserRole)) {
      return next(
        new ForbiddenError(
          `Access denied. Required roles: ${allowedRoles.join(', ')}`
        )
      );
    }

    next();
  };
};

export const requireAdmin = requireRoles(UserRole.ADMIN);
export const requireTechnician = requireRoles(UserRole.TECHNICIAN, UserRole.ADMIN);
export const requireApplicant = requireRoles(
  UserRole.APPLICANT,
  UserRole.TECHNICIAN,
  UserRole.ADMIN
);

export const requireOwnerOrRoles = (
  getResourceUserId: (req: AuthenticatedRequest) => string | Promise<string>,
  ...allowedRoles: UserRole[]
) => {
  return async (
    req: AuthenticatedRequest,
    _res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      if (!req.user) {
        return next(new UnauthorizedError('Authentication required'));
      }

      if (allowedRoles.includes(req.user.role as UserRole)) {
        return next();
      }

      const resourceUserId = await getResourceUserId(req);

      if (req.user.id === resourceUserId) {
        return next();
      }

      return next(
        new ForbiddenError('Access denied. You can only access your own resources')
      );
    } catch (error) {
      next(error);
    }
  };
};
