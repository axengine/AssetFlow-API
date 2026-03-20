import { Request, Response, NextFunction } from 'express';
import { AppError, ValidationError } from '../utils/errors';
import { ZodError } from 'zod';
import logger from '../utils/logger';

export const errorHandler = (
  err: Error,
  req: Request,
  res: Response,
  _next: NextFunction
): void => {
  // 处理 Zod 验证错误
  if (err instanceof ZodError) {
    const formattedErrors = err.errors.map((error) => ({
      path: error.path.join('.'),
      message: error.message,
    }));

    logger.warn('Validation error:', { errors: formattedErrors, path: req.path });

    res.status(400).json({
      success: false,
      error: {
        code: 'VALIDATION_ERROR',
        message: '请求参数验证失败',
        details: formattedErrors,
      },
    });
    return;
  }

  // 处理应用程序错误
  if (err instanceof AppError) {
    logger.warn('Application error:', {
      code: err.code,
      message: err.message,
      statusCode: err.statusCode,
      path: req.path,
    });

    const response: Record<string, unknown> = {
      success: false,
      error: {
        code: err.code,
        message: err.message,
      },
    };

    if (err instanceof ValidationError && err.details) {
      (response.error as Record<string, unknown>).details = err.details;
    }

    res.status(err.statusCode).json(response);
    return;
  }

  // 处理未知错误
  logger.error('Unexpected error:', {
    error: err.message,
    stack: err.stack,
    path: req.path,
    method: req.method,
  });

  // 生产环境不暴露错误详情
  const isDevelopment = process.env.NODE_ENV === 'development';

  const response: Record<string, unknown> = {
    success: false,
    error: {
      code: 'INTERNAL_ERROR',
      message: '服务器内部错误',
    },
  };

  if (isDevelopment) {
    (response.error as Record<string, unknown>).details = err.message;
    (response.error as Record<string, unknown>).stack = err.stack;
  }

  res.status(500).json(response);
};

// 处理未捕获的 Promise 拒绝
export const unhandledRejectionHandler = (reason: unknown): void => {
  logger.error('Unhandled Promise Rejection:', reason);
  process.exit(1);
};

// 处理未捕获的异常
export const uncaughtExceptionHandler = (error: Error): void => {
  logger.error('Uncaught Exception:', error);
  process.exit(1);
};
