import { Request, Response, NextFunction } from 'express';
import { WorkOrderService } from '../services/work-order.service';
import {
  createWorkOrderSchema,
  updateWorkOrderSchema,
  assignWorkOrderSchema,
  completeWorkOrderSchema,
  paginationSchema,
  validate,
} from '../utils/validation.utils';
import { AppError } from '../middleware/error.middleware';
import { AuthRequest } from '../middleware/auth.middleware';
import { WorkOrderStatus, UserRole } from '../types';

export class WorkOrderController {
  private workOrderService: WorkOrderService;

  constructor() {
    this.workOrderService = new WorkOrderService();
  }

  createWorkOrder = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const validation = validate(createWorkOrderSchema)(req.body);
      if (!validation.valid) {
        return next(new AppError(validation.errors?.join(', ') || 'Validation failed', 400));
      }

      if (!req.user) {
        return next(new AppError('Authentication required', 401));
      }

      const workOrder = await this.workOrderService.createWorkOrder({
        ...validation.data!,
        applicantId: req.user.userId,
      });

      res.status(201).json({
        status: 'success',
        data: { workOrder },
      });
    } catch (error) {
      next(error);
    }
  };

  getWorkOrders = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const paginationValidation = validate(paginationSchema)(req.query);
      if (!paginationValidation.valid) {
        return next(new AppError(paginationValidation.errors?.join(', ') || 'Validation failed', 400));
      }

      const { page, limit } = paginationValidation.data!;
      const filters: any = {
        status: req.query.status as WorkOrderStatus | undefined,
        deviceId: req.query.deviceId as string | undefined,
        search: req.query.search as string | undefined,
      };

      if (req.user) {
        if (req.user.role === UserRole.APPLICANT) {
          filters.applicantId = req.user.userId;
        } else if (req.user.role === UserRole.TECHNICIAN && req.query.my === 'true') {
          filters.technicianId = req.user.userId;
        }
      }

      const { workOrders, total } = await this.workOrderService.getWorkOrders(page, limit, filters);

      res.status(200).json({
        status: 'success',
        data: {
          workOrders,
          pagination: {
            page,
            limit,
            total,
            totalPages: Math.ceil(total / limit),
          },
        },
      });
    } catch (error) {
      next(error);
    }
  };

  getWorkOrderById = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;
      const workOrderId = Array.isArray(id) ? id[0] : id;
      const workOrder = await this.workOrderService.getWorkOrderById(workOrderId);

      res.status(200).json({
        status: 'success',
        data: { workOrder },
      });
    } catch (error) {
      next(error);
    }
  };

  updateWorkOrder = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;
      const workOrderId = Array.isArray(id) ? id[0] : id;
      const validation = validate(updateWorkOrderSchema)(req.body);
      if (!validation.valid) {
        return next(new AppError(validation.errors?.join(', ') || 'Validation failed', 400));
      }

      const workOrder = await this.workOrderService.updateWorkOrder(workOrderId, validation.data!);

      res.status(200).json({
        status: 'success',
        data: { workOrder },
      });
    } catch (error) {
      next(error);
    }
  };

  assignWorkOrder = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;
      const workOrderId = Array.isArray(id) ? id[0] : id;
      const validation = validate(assignWorkOrderSchema)(req.body);
      if (!validation.valid) {
        return next(new AppError(validation.errors?.join(', ') || 'Validation failed', 400));
      }

      const workOrder = await this.workOrderService.assignWorkOrder(workOrderId, validation.data!.technicianId);

      res.status(200).json({
        status: 'success',
        data: { workOrder },
      });
    } catch (error) {
      next(error);
    }
  };

  completeWorkOrder = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;
      const workOrderId = Array.isArray(id) ? id[0] : id;
      const validation = validate(completeWorkOrderSchema)(req.body);
      if (!validation.valid) {
        return next(new AppError(validation.errors?.join(', ') || 'Validation failed', 400));
      }

      const workOrder = await this.workOrderService.completeWorkOrder(workOrderId, validation.data!.repairNotes);

      res.status(200).json({
        status: 'success',
        data: { workOrder },
      });
    } catch (error) {
      next(error);
    }
  };

  deleteWorkOrder = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;
      const workOrderId = Array.isArray(id) ? id[0] : id;
      await this.workOrderService.deleteWorkOrder(workOrderId);

      res.status(204).json({
        status: 'success',
        data: null,
      });
    } catch (error) {
      next(error);
    }
  };

  getWorkOrderStats = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const stats = await this.workOrderService.getWorkOrderStats();

      res.status(200).json({
        status: 'success',
        data: { stats },
      });
    } catch (error) {
      next(error);
    }
  };
}
