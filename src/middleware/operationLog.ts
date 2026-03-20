import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../types';
import { prisma } from '../config/database';
import logger from '../utils/logger';

interface OperationLogConfig {
  action: string;
  resource: string;
  getResourceId?: (req: AuthenticatedRequest) => string | undefined;
  getDetails?: (req: AuthenticatedRequest) => Record<string, unknown> | undefined;
}

export const operationLog = (config: OperationLogConfig) => {
  return async (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    // 记录操作前，先执行请求
    res.on('finish', async () => {
      // 只记录成功的操作（2xx 状态码）
      if (res.statusCode < 200 || res.statusCode >= 300) {
        return;
      }

      try {
        const userId = req.user?.id;
        
        // 如果用户未登录，不记录操作日志
        if (!userId) {
          return;
        }

        const resourceId = config.getResourceId?.(req);
        const details = config.getDetails?.(req);

        await prisma.operationLog.create({
          data: {
            userId,
            action: config.action,
            resource: config.resource,
            resourceId,
            details: details || undefined,
            ipAddress: req.ip || req.socket.remoteAddress || undefined,
            userAgent: req.headers['user-agent'] || undefined,
          },
        });

        logger.debug('Operation logged:', {
          userId,
          action: config.action,
          resource: config.resource,
          resourceId,
        });
      } catch (error) {
        // 操作日志记录失败不应影响主业务流程
        logger.error('Failed to log operation:', error);
      }
    });

    next();
  };
};

// 预定义的常用操作日志配置
export const logWorkOrderCreated = operationLog({
  action: 'CREATE',
  resource: 'WORK_ORDER',
  getResourceId: (req) => req.params.id,
  getDetails: (req) => ({
    title: req.body.title,
    equipmentId: req.body.equipmentId,
  }),
});

export const logWorkOrderUpdated = operationLog({
  action: 'UPDATE',
  resource: 'WORK_ORDER',
  getResourceId: (req) => req.params.id,
  getDetails: (req) => req.body,
});

export const logWorkOrderStatusChanged = operationLog({
  action: 'STATUS_CHANGE',
  resource: 'WORK_ORDER',
  getResourceId: (req) => req.params.id,
  getDetails: (req) => ({
    newStatus: req.body.status,
  }),
});

export const logEquipmentCreated = operationLog({
  action: 'CREATE',
  resource: 'EQUIPMENT',
  getResourceId: (req) => req.params.id,
  getDetails: (req) => ({
    name: req.body.name,
    serialNumber: req.body.serialNumber,
  }),
});

export const logEquipmentUpdated = operationLog({
  action: 'UPDATE',
  resource: 'EQUIPMENT',
  getResourceId: (req) => req.params.id,
  getDetails: (req) => req.body,
});
