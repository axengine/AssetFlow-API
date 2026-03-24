import { Request, Response, NextFunction } from 'express';
import * as operationLogRepository from '../repositories/operationLog.repository';
import { AuthenticatedRequest } from '../types';
import logger from '../utils/logger';

const EXCLUDED_PATHS = [
  '/api/health',
  '/api/docs',
];

const getResourceType = (path: string): string => {
  const parts = path.split('/').filter(Boolean);
  if (parts.length >= 2) {
    return parts[1];
  }
  return 'unknown';
};

const getAction = (method: string): string => {
  const actionMap: Record<string, string> = {
    GET: 'read',
    POST: 'create',
    PUT: 'update',
    PATCH: 'update',
    DELETE: 'delete',
  };
  return actionMap[method] || 'unknown';
};

export const operationLogger = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  if (EXCLUDED_PATHS.some(path => req.path.startsWith(path))) {
    next();
    return;
  }

  const user = (req as AuthenticatedRequest).user;
  if (!user) {
    next();
    return;
  }

  const originalEnd = res.end;
  res.end = function (this: Response, ...args: Parameters<typeof res.end>): Response {
    const statusCode = res.statusCode;
    const action = getAction(req.method);
    const resourceType = getResourceType(req.path);
    const resourceId = req.params.id;
    const userAgentHeader = req.headers['user-agent'];
    const userAgentStr = Array.isArray(userAgentHeader) ? userAgentHeader[0] : userAgentHeader;

    if (statusCode >= 200 && statusCode < 400) {
      operationLogRepository.create({
        userId: user.userId,
        action: `${action}_${resourceType}`,
        resourceType,
        resourceId,
        details: {
          method: req.method,
          path: req.path,
          query: req.query as Record<string, unknown>,
          body: req.method !== 'GET' ? req.body : undefined,
          statusCode,
        },
        ipAddress: req.ip || req.socket.remoteAddress || 'unknown',
        userAgent: userAgentStr,
      }).catch((error) => {
        logger.error({ error, message: 'Failed to create operation log' });
      });
    }

    return originalEnd.apply(this, args);
  } as typeof res.end;

  next();
};
