import { Request, Response, NextFunction } from 'express';
import { ZodObject, ZodError } from 'zod';

export const validate =
  (schema: ZodObject<any>) =>
    (req: Request, res: Response, next: NextFunction): void => {
      try {
        schema.parse({
          body: req.body,
          query: req.query,
          params: req.params,
        });
        next();
      } catch (error) {
        if (error instanceof ZodError) {
          res.status(400).json({
            success: false,
            message: 'Validation error',
            errors: error.issues.map((err) => ({
              path: err.path.join('.'),
              message: err.message,
            })),
          });
          return;
        }
        res.status(500).json({
          success: false,
          message: 'Internal server error',
        });
      }
    };