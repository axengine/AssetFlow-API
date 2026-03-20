import { Response, NextFunction } from 'express';
import { AppDataSource } from '../data-source';
import { OperationLog } from '../models/OperationLog';
import { OperationType } from '../models/enums';
import { AuthRequest } from './auth.middleware';
import logger from '../config/logger';

const operationLogRepository = AppDataSource.getRepository(OperationLog);

const getOperationType = (method: string): OperationType => {
  switch (method) {
    case 'POST':
      return OperationType.CREATE;
    case 'PUT':
    case 'PATCH':
      return OperationType.UPDATE;
    case 'DELETE':
      return OperationType.DELETE;
    default:
      return OperationType.READ;
  }
};

const getResourceType = (path: string): string => {
  const pathSegments = path.split('/').filter(Boolean);
  return pathSegments[0] || 'unknown';
};

const getResourceId = (path: string): string | undefined => {
  const uuidRegex = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i;
  const match = path.match(uuidRegex);
  return match?.[0];
};

export const operationLogger = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  const start = Date.now();

  res.on('finish', async () => {
    try {
      const operationLog = new OperationLog();
      operationLog.operationType = getOperationType(req.method);
      operationLog.resourceType = getResourceType(req.path);
      operationLog.resourceId = getResourceId(req.path);
      operationLog.ipAddress = req.ip;
      operationLog.userAgent = req.get('User-Agent');
      operationLog.details = {
        method: req.method,
        path: req.path,
        statusCode: res.statusCode,
        duration: Date.now() - start,
      };

      if (req.user) {
        operationLog.userId = req.user.id;
      }

      await operationLogRepository.save(operationLog);
    } catch (error) {
      logger.error('Failed to save operation log:', error);
    }
  });

  next();
};