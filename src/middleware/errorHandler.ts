import { Request, Response, NextFunction } from 'express';
import { Prisma } from '@prisma/client';
import { ZodError } from 'zod';
import { logger } from '../config/logger';
import { env } from '../config/env';
import { AppError } from '../utils/error';
import { ApiResponse } from '../types';

// 全局错误处理中间件
export function errorHandler(
  err: Error,
  req: Request,
  res: Response,
  _next: NextFunction
): void {
  let statusCode = 500;
  let message = '服务器内部错误';
  let errors: Record<string, string[]> | undefined;

  // 处理自定义应用错误
  if (err instanceof AppError) {
    statusCode = err.statusCode;
    message = err.message;
    if ('errors' in err) {
      errors = (err as unknown as { errors: Record<string, string[]> }).errors;
    }
  }
  // 处理 Zod 验证错误
  else if (err instanceof ZodError) {
    statusCode = 400;
    message = '请求参数验证失败';
    errors = {};
    err.errors.forEach((e) => {
      const path = e.path.join('.');
      if (!errors![path]) {
        errors![path] = [];
      }
      errors![path].push(e.message);
    });
  }
  // 处理 Prisma 错误
  else if (err instanceof Prisma.PrismaClientKnownRequestError) {
    switch (err.code) {
      case 'P2002':
        statusCode = 409;
        message = '资源已存在';
        break;
      case 'P2025':
        statusCode = 404;
        message = '资源未找到';
        break;
      case 'P2003':
        statusCode = 400;
        message = '外键约束失败';
        break;
      default:
        statusCode = 400;
        message = '数据库操作失败';
    }
  }
  // 处理 JWT 错误
  else if (err.name === 'JsonWebTokenError') {
    statusCode = 401;
    message = '无效的令牌';
  } else if (err.name === 'TokenExpiredError') {
    statusCode = 401;
    message = '令牌已过期';
  }

  // 记录错误日志
  if (statusCode >= 500) {
    logger.error('服务器错误', {
      error: err.message,
      stack: err.stack,
      path: req.path,
      method: req.method,
      ip: req.ip,
    });
  } else {
    logger.warn('客户端错误', {
      statusCode,
      message,
      path: req.path,
      method: req.method,
      ip: req.ip,
    });
  }

  // 构建响应
  const response: ApiResponse = {
    success: false,
    message,
    errors,
  };

  // 开发环境添加堆栈信息
  if (env.NODE_ENV === 'development' && statusCode >= 500) {
    response.data = { stack: err.stack } as unknown as undefined;
  }

  res.status(statusCode).json(response);
}

// 404 处理中间件
export function notFoundHandler(req: Request, res: Response): void {
  const response: ApiResponse = {
    success: false,
    message: `找不到路径: ${req.method} ${req.path}`,
  };
  res.status(404).json(response);
}
