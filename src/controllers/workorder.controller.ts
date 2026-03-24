import { Request, Response, NextFunction } from 'express';
import * as workOrderService from '../services/workorder.service';
import { ApiResponse, PaginationParams } from '../types';
import { UserRole } from '@prisma/client';

// 创建工单
export async function createWorkOrder(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const workOrder = await workOrderService.createWorkOrder(
      req.body,
      req.user!.id
    );
    
    const response: ApiResponse<typeof workOrder> = {
      success: true,
      message: '工单创建成功',
      data: workOrder,
    };
    
    res.status(201).json(response);
  } catch (error) {
    next(error);
  }
}

// 获取工单列表
export async function getWorkOrders(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const params: PaginationParams & { status?: string; priority?: string; equipmentId?: string; myWorkOrders?: string } = {
      page: parseInt(req.query.page as string) || 1,
      limit: parseInt(req.query.limit as string) || 10,
      sortBy: req.query.sortBy as string,
      sortOrder: (req.query.sortOrder as 'asc' | 'desc') || 'desc',
      status: req.query.status as string,
      priority: req.query.priority as string,
      equipmentId: req.query.equipmentId as string,
      myWorkOrders: req.query.myWorkOrders as string,
    };
    
    const result = await workOrderService.getWorkOrders(
      {
        ...params,
        myWorkOrders: params.myWorkOrders === 'true',
      },
      req.user!.id,
      req.user!.role as UserRole
    );
    
    const response: ApiResponse<typeof result.data> = {
      success: true,
      message: '获取工单列表成功',
      data: result.data,
      meta: result.meta,
    };
    
    res.json(response);
  } catch (error) {
    next(error);
  }
}

// 获取单个工单
export async function getWorkOrderById(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { id } = req.params;
    const workOrder = await workOrderService.getWorkOrderById(id);
    
    const response: ApiResponse<typeof workOrder> = {
      success: true,
      message: '获取工单详情成功',
      data: workOrder,
    };
    
    res.json(response);
  } catch (error) {
    next(error);
  }
}

// 更新工单
export async function updateWorkOrder(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { id } = req.params;
    const workOrder = await workOrderService.updateWorkOrder(
      id,
      req.body,
      req.user!.id,
      req.user!.role as UserRole
    );
    
    const response: ApiResponse<typeof workOrder> = {
      success: true,
      message: '工单更新成功',
      data: workOrder,
    };
    
    res.json(response);
  } catch (error) {
    next(error);
  }
}

// 指派工单
export async function assignWorkOrder(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { id } = req.params;
    const { technicianId } = req.body;
    
    const workOrder = await workOrderService.assignWorkOrder(
      id,
      technicianId,
      req.user!.role as UserRole
    );
    
    const response: ApiResponse<typeof workOrder> = {
      success: true,
      message: '工单指派成功',
      data: workOrder,
    };
    
    res.json(response);
  } catch (error) {
    next(error);
  }
}

// 开始维修
export async function startWorkOrder(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { id } = req.params;
    const workOrder = await workOrderService.startWorkOrder(
      id,
      req.user!.id,
      req.user!.role as UserRole
    );
    
    const response: ApiResponse<typeof workOrder> = {
      success: true,
      message: '工单开始维修',
      data: workOrder,
    };
    
    res.json(response);
  } catch (error) {
    next(error);
  }
}

// 完成工单
export async function completeWorkOrder(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { id } = req.params;
    const { solution, cost } = req.body;
    
    const workOrder = await workOrderService.completeWorkOrder(
      id,
      { solution, cost },
      req.user!.id,
      req.user!.role as UserRole
    );
    
    const response: ApiResponse<typeof workOrder> = {
      success: true,
      message: '工单已完成',
      data: workOrder,
    };
    
    res.json(response);
  } catch (error) {
    next(error);
  }
}

// 取消工单
export async function cancelWorkOrder(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { id } = req.params;
    const workOrder = await workOrderService.cancelWorkOrder(
      id,
      req.user!.id,
      req.user!.role as UserRole
    );
    
    const response: ApiResponse<typeof workOrder> = {
      success: true,
      message: '工单已取消',
      data: workOrder,
    };
    
    res.json(response);
  } catch (error) {
    next(error);
  }
}

// 删除工单
export async function deleteWorkOrder(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { id } = req.params;
    await workOrderService.deleteWorkOrder(id);
    
    const response: ApiResponse = {
      success: true,
      message: '工单删除成功',
    };
    
    res.json(response);
  } catch (error) {
    next(error);
  }
}
