import { Response, NextFunction } from 'express';
import { WorkOrderService } from '../services/workorder.service';
import { AuthRequest } from '../middleware/auth.middleware';
import { WorkOrderStatus } from '../models/enums';

export class WorkOrderController {
  private workOrderService: WorkOrderService;

  constructor() {
    this.workOrderService = new WorkOrderService();
  }

  createWorkOrder = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      if (!req.user) {
        res.status(401).json({
          success: false,
          message: 'Not authenticated',
        });
        return;
      }

      const workOrder = await this.workOrderService.createWorkOrder({
        ...req.body,
        applicantId: req.user.id,
      });
      res.status(201).json({
        success: true,
        message: 'Work order created successfully',
        data: { workOrder },
      });
    } catch (error) {
      next(error);
    }
  };

  getAllWorkOrders = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
  ) => {
    try {
      const page = Number(req.query.page) || 1;
      const limit = Number(req.query.limit) || 10;
      const status = req.query.status as WorkOrderStatus | undefined;
      const userId = req.user?.id;
      const userRole = req.user?.role;

      const result = await this.workOrderService.findAll(
        page,
        limit,
        status,
        userId,
        userRole
      );
      res.status(200).json({
        success: true,
        message: 'Work orders retrieved successfully',
        data: {
          workOrders: result.workOrders,
          pagination: {
            page,
            limit,
            total: result.total,
            pages: Math.ceil(result.total / limit),
          },
        },
      });
    } catch (error) {
      next(error);
    }
  };

  getWorkOrderById = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
  ) => {
    try {
      const workOrder = await this.workOrderService.findById(req.params.id as string);
      res.status(200).json({
        success: true,
        message: 'Work order retrieved successfully',
        data: { workOrder },
      });
    } catch (error) {
      next(error);
    }
  };

  updateWorkOrder = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
  ) => {
    try {
      const workOrder = await this.workOrderService.updateWorkOrder(
        req.params.id as string,
        req.body
      );
      res.status(200).json({
        success: true,
        message: 'Work order updated successfully',
        data: { workOrder },
      });
    } catch (error) {
      next(error);
    }
  };

  assignWorkOrder = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
  ) => {
    try {
      const workOrder = await this.workOrderService.assignWorkOrder(
        req.params.id as string,
        req.body
      );
      res.status(200).json({
        success: true,
        message: 'Work order assigned successfully',
        data: { workOrder },
      });
    } catch (error) {
      next(error);
    }
  };

  completeWorkOrder = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
  ) => {
    try {
      const workOrder = await this.workOrderService.completeWorkOrder(
        req.params.id as string,
        req.body
      );
      res.status(200).json({
        success: true,
        message: 'Work order completed successfully',
        data: { workOrder },
      });
    } catch (error) {
      next(error);
    }
  };

  deleteWorkOrder = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
  ) => {
    try {
      await this.workOrderService.deleteWorkOrder(req.params.id as string);
      res.status(200).json({
        success: true,
        message: 'Work order deleted successfully',
      });
    } catch (error) {
      next(error);
    }
  };
}