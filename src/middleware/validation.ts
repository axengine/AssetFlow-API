import { Request, Response, NextFunction } from 'express';
import { ZodSchema, ZodError } from 'zod';
import { AppError } from '../utils/error';

// Zod 验证中间件工厂
export function validate(schema: {
  body?: ZodSchema;
  query?: ZodSchema;
  params?: ZodSchema;
}) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    try {
      if (schema.body) {
        const result = schema.body.safeParse(req.body);
        if (!result.success) {
          throw formatZodError(result.error);
        }
        req.body = result.data;
      }

      if (schema.query) {
        const result = schema.query.safeParse(req.query);
        if (!result.success) {
          throw formatZodError(result.error);
        }
        req.query = result.data as Record<string, unknown>;
      }

      if (schema.params) {
        const result = schema.params.safeParse(req.params);
        if (!result.success) {
          throw formatZodError(result.error);
        }
        req.params = result.data as Record<string, string>;
      }

      next();
    } catch (error) {
      next(error);
    }
  };
}

// 格式化 Zod 错误
function formatZodError(error: ZodError): AppError {
  const errors: Record<string, string[]> = {};
  
  error.errors.forEach((err) => {
    const path = err.path.join('.');
    if (!errors[path]) {
      errors[path] = [];
    }
    errors[path].push(err.message);
  });

  const appError = new AppError('请求参数验证失败', 400);
  (appError as unknown as { errors: Record<string, string[]> }).errors = errors;
  return appError;
}
