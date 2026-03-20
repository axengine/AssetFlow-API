import { Request, Response, NextFunction } from 'express';
import { workOrderService } from '../services/workorder.service';
import { AuthenticatedRequest, PaginationParams } from '../types';
import {
  createWorkOrderSchema,
  updateWorkOrderSchema,
  assignWorkOrderSchema,
  updateWorkOrderStatusSchema,
  paginationSchema,
} from '../utils/validators';
import { WorkOrderStatus } from '@prisma/client';

export class WorkOrderController {
  async getAll(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const query = paginationSchema.parse(req.query);
      const params: PaginationParams = {
        page: Number(query.page) || 1,
        limit: Number(query.limit) || 10,
        sortBy: query.sortBy,
        sortOrder: query.sortOrder,
      };

      const filters: {
        status?: WorkOrderStatus;
        equipmentId?: string;
        creatorId?: string;
        assigneeId?: string;
      } = {};

      if (req.query.status) {
        filters.status = req.query.status as WorkOrderStatus;
      }
      if (req.query.equipmentId) {
        filters.equipmentId = req.query.equipmentId as string;
      }
      if (req.query.creatorId) {
        filters.creatorId = req.query.creatorId as string;
      }
      if (req.query.assigneeId) {
        filters.assigneeId = req.query.assigneeId as string;
      }

      const result = await workOrderService.findAll(params, filters);

      res.json({
        success: true,
        ...result,
      });
    } catch (error) {
      next(error);
    }
  }

  async getById(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;
      const workOrder = await workOrderService.findById(id);

      res.json({
        success: true,
        data: workOrder,
      });
    } catch (error) {
      next(error);
    }
  }

  async create(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({
          success: false,
          error: {
            code: 'UNAUTHORIZED',
            message: '请先登录',
          },
        });
        return;
      }

      const validatedData = createWorkOrderSchema.parse(req.body);
      const workOrder = await workOrderService.create(validatedData, req.user);

      res.status(201).json({
        success: true,
        data: workOrder,
      });
    } catch (error) {
      next(error);
    }
  }

  async update(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({
          success: false,
          error: {
            code: 'UNAUTHORIZED',
            message: '请先登录',
          },
        });
        return;
      }

      const { id } = req.params;
      const validatedData = updateWorkOrderSchema.parse(req.body);
      const workOrder = await workOrderService.update(id, validatedData, req.user);

      res.json({
        success: true,
        data: workOrder,
      });
    } catch (error) {
      next(error);
    }
  }

  async assign(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({
          success: false,
          error: {
            code: 'UNAUTHORIZED',
            message: '请先登录',
          },
        });
        return;
      }

      const { id } = req.params;
      const validatedData = assignWorkOrderSchema.parse(req.body);
      const workOrder = await workOrderService.assign(id, validatedData.assigneeId, req.user);

      res.json({
        success: true,
        data: workOrder,
      });
    } catch (error) {
      next(error);
    }
  }

  async updateStatus(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({
          success: false,
          error: {
            code: 'UNAUTHORIZED',
            message: '请先登录',
          },
        });
        return;
      }

      const { id } = req.params;
      const validatedData = updateWorkOrderStatusSchema.parse(req.body);
      const workOrder = await workOrderService.updateStatus(id, validatedData.status, req.user);

      res.json({
        success: true,
        data: workOrder,
      });
    } catch (error) {
      next(error);
    }
  }

  async delete(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({
          success: false,
          error: {
            code: 'UNAUTHORIZED',
            message: '请先登录',
          },
        });
        return;
      }

      const { id } = req.params;
      await workOrderService.delete(id, req.user);

      res.status(204).send();
    } catch (error) {
      next(error);
    }
  }
}

export const workOrderController = new WorkOrderController();
