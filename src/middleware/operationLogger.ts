import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../types/express';
import { query } from '../database/connection';
import { logger } from '../utils/logger';

export const operationLogger = (action: string, resource: string) => {
  return async (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    const originalJson = res.json.bind(res);
    const startTime = Date.now();

    res.json = (body: unknown): Response => {
      const duration = Date.now() - startTime;

      const logOperation = async (): Promise<void> => {
        try {
          if (req.user?.id) {
            await query(
              `INSERT INTO operation_logs 
               (user_id, action, resource, resource_id, details, ip_address, user_agent) 
               VALUES ($1, $2, $3, $4, $5, $6, $7)`,
              [
                req.user.id,
                action,
                resource,
                req.params.id || null,
                JSON.stringify({
                  method: req.method,
                  path: req.path,
                  body: req.body,
                  query: req.query,
                  responseStatus: res.statusCode,
                  duration: `${duration}ms`,
                }),
                req.ip || 'unknown',
                req.get('user-agent') || 'unknown',
              ]
            );
          }
        } catch (error) {
          logger.error('Failed to log operation', error);
        }
      };

      logOperation().catch((err) => logger.error('Operation logging error', err));

      return originalJson(body);
    };

    next();
  };
};
