import { Response, NextFunction } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { AuthenticatedRequest, ApiResponse } from '../types/express';
import { AppError } from '../utils/errors';
import { logger } from '../utils/logger';
import { ZodError } from 'zod';

export const errorHandler = (
  err: Error | AppError | ZodError,
  req: AuthenticatedRequest,
  res: Response,
  _next: NextFunction
): void => {
  let statusCode = 500;
  let errorCode = 'INTERNAL_ERROR';
  let message = 'An unexpected error occurred';
  let details: unknown = undefined;

  if (err instanceof AppError) {
    statusCode = err.statusCode;
    errorCode = err.code;
    message = err.message;
    details = err.details;
  } else if (err instanceof ZodError) {
    statusCode = 400;
    errorCode = 'VALIDATION_ERROR';
    message = 'Validation failed';
    details = err.errors;
  } else if (err.name === 'JsonWebTokenError') {
    statusCode = 401;
    errorCode = 'INVALID_TOKEN';
    message = 'Invalid token';
  } else if (err.name === 'TokenExpiredError') {
    statusCode = 401;
    errorCode = 'TOKEN_EXPIRED';
    message = 'Token expired';
  }

  const errorId = uuidv4();

  if (statusCode >= 500) {
    logger.error(`Error ID: ${errorId}`, {
      error: err.message,
      stack: err.stack,
      path: req.path,
      method: req.method,
      user: req.user?.id,
      body: req.body,
    });
  } else {
    logger.warn(`Error ID: ${errorId}`, {
      error: err.message,
      path: req.path,
      method: req.method,
      user: req.user?.id,
    });
  }

  const response: ApiResponse = {
    success: false,
    message,
    error: {
      code: errorCode,
      message,
      details: process.env.NODE_ENV === 'production' ? undefined : details,
    },
  };

  res.status(statusCode).json(response);
};

export const notFoundHandler = (
  req: AuthenticatedRequest,
  res: Response,
  _next: NextFunction
): void => {
  const response: ApiResponse = {
    success: false,
    message: `Route ${req.method} ${req.path} not found`,
    error: {
      code: 'NOT_FOUND',
      message: `Route ${req.method} ${req.path} not found`,
    },
  };

  res.status(404).json(response);
};
