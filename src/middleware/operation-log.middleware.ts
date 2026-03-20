import { Response, NextFunction } from 'express';
import { AuthRequest } from './auth.middleware';
import { OperationLog } from '../models/operation-log.model';
import { AppDataSource } from '../data-source';
import { logger } from '../utils/logger';

export const operationLog = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  const startTime = Date.now();

  res.on('finish', async () => {
    try {
      const logRepository = AppDataSource.getRepository(OperationLog);

      const log = new OperationLog();
      log.userId = req.user?.userId || 'anonymous';
      log.userName = req.user?.email || 'anonymous';
      log.action = `${req.method} ${req.path}`;
      log.resourceType = getResourceType(req.path);
      log.resourceId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
      log.details = {
        method: req.method,
        path: req.path,
        statusCode: res.statusCode,
        duration: Date.now() - startTime,
        query: req.query,
        body: req.method !== 'GET' ? req.body : undefined,
      };
      log.ipAddress = req.ip || req.connection.remoteAddress || '';
      log.userAgent = req.get('User-Agent') || '';

      await logRepository.save(log);
    } catch (error) {
      logger.error('Failed to save operation log:', error);
    }
  });

  next();
};

const getResourceType = (path: string): string => {
  if (path.includes('/api/auth')) return 'auth';
  if (path.includes('/api/users')) return 'user';
  if (path.includes('/api/devices')) return 'device';
  if (path.includes('/api/work-orders')) return 'work_order';
  return 'other';
};
