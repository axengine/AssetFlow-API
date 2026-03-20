import { z } from 'zod';
import { Request, Response, NextFunction } from 'express';
import { ValidationError } from '../utils/errors';

export const validate = (schema: z.Schema) => {
  return async (req: Request, _res: Response, next: NextFunction): Promise<void> => {
    try {
      await schema.parseAsync({
        body: req.body,
        query: req.query,
        params: req.params,
      });
      next();
    } catch (error) {
      if (error instanceof z.ZodError) {
        next(new ValidationError('Validation failed', error.errors));
      } else {
        next(error);
      }
    }
  };
};

export const userSchemas = {
  register: z.object({
    body: z.object({
      username: z.string().min(3).max(50),
      email: z.string().email(),
      password: z.string().min(6).max(100),
      role: z.enum(['applicant', 'technician', 'admin']).optional(),
    }),
  }),

  login: z.object({
    body: z.object({
      username: z.string().min(1),
      password: z.string().min(1),
    }),
  }),

  update: z.object({
    params: z.object({
      id: z.string().uuid(),
    }),
    body: z.object({
      email: z.string().email().optional(),
      password: z.string().min(6).max(100).optional(),
    }),
  }),
};

export const deviceSchemas = {
  create: z.object({
    body: z.object({
      name: z.string().min(1).max(255),
      serial_number: z.string().min(1).max(100),
      location: z.string().min(1).max(255),
      description: z.string().optional(),
    }),
  }),

  update: z.object({
    params: z.object({
      id: z.string().uuid(),
    }),
    body: z.object({
      name: z.string().min(1).max(255).optional(),
      location: z.string().min(1).max(255).optional(),
      status: z.enum(['normal', 'under_maintenance', 'repaired', 'scrapped']).optional(),
      description: z.string().optional(),
    }),
  }),

  query: z.object({
    query: z.object({
      page: z.string().regex(/^\d+$/).optional(),
      limit: z.string().regex(/^\d+$/).optional(),
      status: z.enum(['normal', 'under_maintenance', 'repaired', 'scrapped']).optional(),
      location: z.string().optional(),
      search: z.string().optional(),
    }),
  }),
};

export const workOrderSchemas = {
  create: z.object({
    body: z.object({
      title: z.string().min(1).max(255),
      description: z.string().min(1),
      device_id: z.string().uuid(),
      priority: z.enum(['low', 'medium', 'high', 'urgent']).default('medium'),
    }),
  }),

  update: z.object({
    params: z.object({
      id: z.string().uuid(),
    }),
    body: z.object({
      title: z.string().min(1).max(255).optional(),
      description: z.string().optional(),
      priority: z.enum(['low', 'medium', 'high', 'urgent']).optional(),
      notes: z.string().optional(),
    }),
  }),

  assign: z.object({
    params: z.object({
      id: z.string().uuid(),
    }),
    body: z.object({
      technician_id: z.string().uuid(),
    }),
  }),

  updateStatus: z.object({
    params: z.object({
      id: z.string().uuid(),
    }),
    body: z.object({
      status: z.enum(['pending', 'assigned', 'in_progress', 'completed', 'cancelled']),
      notes: z.string().optional(),
    }),
  }),

  query: z.object({
    query: z.object({
      page: z.string().regex(/^\d+$/).optional(),
      limit: z.string().regex(/^\d+$/).optional(),
      status: z.enum(['pending', 'assigned', 'in_progress', 'completed', 'cancelled']).optional(),
      priority: z.enum(['low', 'medium', 'high', 'urgent']).optional(),
      applicant_id: z.string().uuid().optional(),
      technician_id: z.string().uuid().optional(),
      device_id: z.string().uuid().optional(),
    }),
  }),
};
