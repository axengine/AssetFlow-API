import { Request, Response, NextFunction, Router } from 'express';
import * as workOrderService from '../services/workOrder.service';
import { authenticate, authorize } from '../middleware/auth';
import { validate } from '../middleware/validate';
import {
  createWorkOrderSchema,
  updateWorkOrderSchema,
  assignWorkOrderSchema,
  updateStatusSchema,
} from '../validators/workOrder.validator';
import { UserRole, AuthenticatedRequest, WorkOrderStatus } from '../types';
import { getQueryParam, getQueryParamAsNumber, getQueryParamAsEnum } from '../utils/query';

const router = Router();

const createWorkOrder = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = (req as AuthenticatedRequest).user!.userId;
    const workOrder = await workOrderService.createWorkOrder(req.body, userId);
    res.status(201).json({
      success: true,
      data: workOrder,
    });
  } catch (error) {
    next(error);
  }
};

const getWorkOrderById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const workOrder = await workOrderService.getWorkOrderById(req.params.id);
    res.json({
      success: true,
      data: workOrder,
    });
  } catch (error) {
    next(error);
  }
};

const getAllWorkOrders = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const page = getQueryParamAsNumber(req, 'page', 1);
    const limit = getQueryParamAsNumber(req, 'limit', 10);
    const status = getQueryParamAsEnum(req, 'status', Object.values(WorkOrderStatus));
    const priority = getQueryParam(req, 'priority');
    const applicantId = getQueryParam(req, 'applicantId');
    const technicianId = getQueryParam(req, 'technicianId');
    const equipmentId = getQueryParam(req, 'equipmentId');
    
    const result = await workOrderService.getAllWorkOrders(page, limit, {
      status,
      priority: priority || undefined,
      applicantId: applicantId || undefined,
      technicianId: technicianId || undefined,
      equipmentId: equipmentId || undefined,
    });
    res.json({
      success: true,
      data: result.workOrders,
      pagination: {
        page,
        limit,
        total: result.total,
        totalPages: Math.ceil(result.total / limit),
      },
    });
  } catch (error) {
    next(error);
  }
};

const updateWorkOrder = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { userId, role } = (req as AuthenticatedRequest).user!;
    const workOrder = await workOrderService.updateWorkOrder(
      req.params.id,
      req.body,
      userId,
      role
    );
    res.json({
      success: true,
      data: workOrder,
    });
  } catch (error) {
    next(error);
  }
};

const assignWorkOrder = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const workOrder = await workOrderService.assignWorkOrder(
      req.params.id,
      req.body.technicianId
    );
    res.json({
      success: true,
      data: workOrder,
    });
  } catch (error) {
    next(error);
  }
};

const updateStatus = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { userId, role } = (req as AuthenticatedRequest).user!;
    const workOrder = await workOrderService.updateWorkOrderStatus(
      req.params.id,
      req.body,
      userId,
      role
    );
    res.json({
      success: true,
      data: workOrder,
    });
  } catch (error) {
    next(error);
  }
};

const cancelWorkOrder = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { userId, role } = (req as AuthenticatedRequest).user!;
    const workOrder = await workOrderService.cancelWorkOrder(req.params.id, userId, role);
    res.json({
      success: true,
      data: workOrder,
    });
  } catch (error) {
    next(error);
  }
};

const deleteWorkOrder = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    await workOrderService.deleteWorkOrder(req.params.id);
    res.json({
      success: true,
      message: 'Work order deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

const getMyWorkOrders = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = (req as AuthenticatedRequest).user!.userId;
    const page = getQueryParamAsNumber(req, 'page', 1);
    const limit = getQueryParamAsNumber(req, 'limit', 10);
    
    const result = await workOrderService.getMyWorkOrders(userId, page, limit);
    res.json({
      success: true,
      data: result.workOrders,
      pagination: {
        page,
        limit,
        total: result.total,
        totalPages: Math.ceil(result.total / limit),
      },
    });
  } catch (error) {
    next(error);
  }
};

const getAssignedWorkOrders = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = (req as AuthenticatedRequest).user!.userId;
    const page = getQueryParamAsNumber(req, 'page', 1);
    const limit = getQueryParamAsNumber(req, 'limit', 10);
    
    const result = await workOrderService.getAssignedWorkOrders(userId, page, limit);
    res.json({
      success: true,
      data: result.workOrders,
      pagination: {
        page,
        limit,
        total: result.total,
        totalPages: Math.ceil(result.total / limit),
      },
    });
  } catch (error) {
    next(error);
  }
};

router.post(
  '/',
  authenticate,
  authorize(UserRole.APPLICANT, UserRole.ADMIN),
  validate(createWorkOrderSchema),
  createWorkOrder
);

router.get(
  '/my',
  authenticate,
  authorize(UserRole.APPLICANT),
  getMyWorkOrders
);

router.get(
  '/assigned',
  authenticate,
  authorize(UserRole.TECHNICIAN),
  getAssignedWorkOrders
);

router.get(
  '/',
  authenticate,
  getAllWorkOrders
);

router.get(
  '/:id',
  authenticate,
  getWorkOrderById
);

router.put(
  '/:id',
  authenticate,
  validate(updateWorkOrderSchema),
  updateWorkOrder
);

router.put(
  '/:id/assign',
  authenticate,
  authorize(UserRole.ADMIN),
  validate(assignWorkOrderSchema),
  assignWorkOrder
);

router.put(
  '/:id/status',
  authenticate,
  validate(updateStatusSchema),
  updateStatus
);

router.put(
  '/:id/cancel',
  authenticate,
  cancelWorkOrder
);

router.delete(
  '/:id',
  authenticate,
  authorize(UserRole.ADMIN),
  deleteWorkOrder
);

export default router;
