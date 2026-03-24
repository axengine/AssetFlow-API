import { Request, Response, NextFunction } from 'express';
import { prisma } from '../config/database';
import { logger } from '../config/logger';
import { OperationLogData } from '../types';

// 操作日志中间件
export function operationLog(action: string, resource: string) {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    // 保存原始 json 方法
    const originalJson = res.json.bind(res);
    
    // 重写 json 方法以捕获响应
    res.json = function(body: unknown) {
      // 异步记录日志，不阻塞响应
      if (req.user) {
        const logData: OperationLogData = {
          action,
          resource,
          resourceId: req.params.id,
          details: {
            method: req.method,
            path: req.path,
            body: sanitizeBody(req.body),
            query: req.query,
            statusCode: res.statusCode,
            success: body && typeof body === 'object' && 'success' in body ? body.success : undefined,
          },
        };
        
        recordLog(req.user.id, logData, req).catch((err) => {
          logger.error('记录操作日志失败', { error: err });
        });
      }
      
      // 调用原始方法
      return originalJson(body);
    };
    
    next();
  };
}

// 记录操作日志
async function recordLog(
  userId: string,
  data: OperationLogData,
  req: Request
): Promise<void> {
  try {
    await prisma.operationLog.create({
      data: {
        userId,
        action: data.action,
        resource: data.resource,
        resourceId: data.resourceId,
        details: data.details || {},
        ipAddress: req.ip || null,
        userAgent: req.get('user-agent') || null,
      },
    });
  } catch (error) {
    logger.error('保存操作日志失败', { error, userId, data });
  }
}

// 清理敏感字段
function sanitizeBody(body: Record<string, unknown>): Record<string, unknown> {
  if (!body || typeof body !== 'object') {
    return body;
  }
  
  const sanitized = { ...body };
  const sensitiveFields = ['password', 'confirmPassword', 'oldPassword', 'newPassword', 'token'];
  
  sensitiveFields.forEach((field) => {
    if (field in sanitized) {
      sanitized[field] = '***';
    }
  });
  
  return sanitized;
}

// 手动记录操作日志（用于服务层）
export async function logOperation(
  userId: string,
  data: OperationLogData,
  req?: Request
): Promise<void> {
  try {
    await prisma.operationLog.create({
      data: {
        userId,
        action: data.action,
        resource: data.resource,
        resourceId: data.resourceId,
        details: data.details || {},
        ipAddress: req?.ip || null,
        userAgent: req?.get('user-agent') || null,
      },
    });
  } catch (error) {
    logger.error('保存操作日志失败', { error, userId, data });
  }
}
