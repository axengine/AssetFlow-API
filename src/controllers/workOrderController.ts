import { Response, NextFunction } from 'express';
import { AuthenticatedRequest, ApiResponse, PaginatedResponse } from '../types/express';
import { WorkOrderService } from '../services/workOrderService';
import { WorkOrder, WorkOrderStatus } from '../types';

export class WorkOrderController {
  private workOrderService: WorkOrderService;

  constructor(workOrderService: WorkOrderService) {
    this.workOrderService = workOrderService;
  }

  createWorkOrder = async (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      if (!req.user) {
        return next(new Error('User not found in request'));
      }

      const workOrder = await this.workOrderService.createWorkOrder(
        req.body,
        req.user.id
      );

      const response: ApiResponse<WorkOrder> = {
        success: true,
        data: workOrder,
        message: 'Work order created successfully',
      };

      res.status(201).json(response);
    } catch (error) {
      next(error);
    }
  };

  getWorkOrderById = async (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const result = await this.workOrderService.getWorkOrderById(req.params.id);

      const response: ApiResponse<typeof result> = {
        success: true,
        data: result,
      };

      res.status(200).json(response);
    } catch (error) {
      next(error);
    }
  };

  getAllWorkOrders = async (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const page = parseInt(req.query.page as string, 10) || 1;
      const limit = parseInt(req.query.limit as string, 10) || 10;
      const status = req.query.status as WorkOrderStatus | undefined;
      const priority = req.query.priority as 'low' | 'medium' | 'high' | 'urgent' | undefined;
      const applicant_id = req.query.applicant_id as string | undefined;
      const technician_id = req.query.technician_id as string | undefined;
      const device_id = req.query.device_id as string | undefined;

      const result = await this.workOrderService.getAllWorkOrders({
        page,
        limit,
        status,
        priority,
        applicant_id,
        technician_id,
        device_id,
      });

      const response: ApiResponse<PaginatedResponse<WorkOrder>> = {
        success: true,
        data: {
          items: result.workOrders,
          total: result.total,
          page: result.page,
          limit: result.limit,
          total_pages: result.total_pages,
        },
      };

      res.status(200).json(response);
    } catch (error) {
      next(error);
    }
  };

  updateWorkOrder = async (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      if (!req.user) {
        return next(new Error('User not found in request'));
      }

      const workOrder = await this.workOrderService.updateWorkOrder(
        req.params.id,
        req.body,
        req.user.id,
        req.user.role
      );

      const response: ApiResponse<WorkOrder> = {
        success: true,
        data: workOrder,
        message: 'Work order updated successfully',
      };

      res.status(200).json(response);
    } catch (error) {
      next(error);
    }
  };

  assignTechnician = async (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const workOrder = await this.workOrderService.assignTechnician(
        req.params.id,
        req.body.technician_id
      );

      const response: ApiResponse<WorkOrder> = {
        success: true,
        data: workOrder,
        message: 'Technician assigned successfully',
      };

      res.status(200).json(response);
    } catch (error) {
      next(error);
    }
  };

  updateStatus = async (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      if (!req.user) {
        return next(new Error('User not found in request'));
      }

      const workOrder = await this.workOrderService.updateWorkOrderStatus(
        req.params.id,
        req.body.status,
        req.body.notes,
        req.user.id,
        req.user.role
      );

      const response: ApiResponse<WorkOrder> = {
        success: true,
        data: workOrder,
        message: 'Work order status updated successfully',
      };

      res.status(200).json(response);
    } catch (error) {
      next(error);
    }
  };

  deleteWorkOrder = async (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      if (!req.user) {
        return next(new Error('User not found in request'));
      }

      await this.workOrderService.deleteWorkOrder(
        req.params.id,
        req.user.id,
        req.user.role
      );

      const response: ApiResponse = {
        success: true,
        message: 'Work order deleted successfully',
      };

      res.status(200).json(response);
    } catch (error) {
      next(error);
    }
  };
}
