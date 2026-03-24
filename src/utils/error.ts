// 自定义应用错误类
export class AppError extends Error {
  public statusCode: number;
  public isOperational: boolean;

  constructor(message: string, statusCode: number, isOperational = true) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = isOperational;
    Error.captureStackTrace(this, this.constructor);
  }
}

// 404 错误
export class NotFoundError extends AppError {
  constructor(message = '资源未找到') {
    super(message, 404);
  }
}

// 400 错误
export class BadRequestError extends AppError {
  constructor(message = '请求参数错误') {
    super(message, 400);
  }
}

// 401 错误
export class UnauthorizedError extends AppError {
  constructor(message = '未授权访问') {
    super(message, 401);
  }
}

// 403 错误
export class ForbiddenError extends AppError {
  constructor(message = '禁止访问') {
    super(message, 403);
  }
}

// 409 冲突错误
export class ConflictError extends AppError {
  constructor(message = '资源冲突') {
    super(message, 409);
  }
}
