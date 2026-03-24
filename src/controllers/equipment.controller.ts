import { Request, Response, NextFunction } from 'express';
import * as equipmentService from '../services/equipment.service';
import { ApiResponse, PaginationParams } from '../types';

// 创建设备
export async function createEquipment(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const equipment = await equipmentService.createEquipment(req.body);
    
    const response: ApiResponse<typeof equipment> = {
      success: true,
      message: '设备创建成功',
      data: equipment,
    };
    
    res.status(201).json(response);
  } catch (error) {
    next(error);
  }
}

// 获取设备列表
export async function getEquipments(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const params: PaginationParams & { type?: string; status?: string; search?: string } = {
      page: parseInt(req.query.page as string) || 1,
      limit: parseInt(req.query.limit as string) || 10,
      sortBy: req.query.sortBy as string,
      sortOrder: (req.query.sortOrder as 'asc' | 'desc') || 'desc',
      type: req.query.type as string,
      status: req.query.status as string,
      search: req.query.search as string,
    };
    
    const result = await equipmentService.getEquipments(params);
    
    const response: ApiResponse<typeof result.data> = {
      success: true,
      message: '获取设备列表成功',
      data: result.data,
      meta: result.meta,
    };
    
    res.json(response);
  } catch (error) {
    next(error);
  }
}

// 获取单个设备
export async function getEquipmentById(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { id } = req.params;
    const equipment = await equipmentService.getEquipmentById(id);
    
    const response: ApiResponse<typeof equipment> = {
      success: true,
      message: '获取设备详情成功',
      data: equipment,
    };
    
    res.json(response);
  } catch (error) {
    next(error);
  }
}

// 更新设备
export async function updateEquipment(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { id } = req.params;
    const equipment = await equipmentService.updateEquipment(id, req.body);
    
    const response: ApiResponse<typeof equipment> = {
      success: true,
      message: '设备更新成功',
      data: equipment,
    };
    
    res.json(response);
  } catch (error) {
    next(error);
  }
}

// 删除设备
export async function deleteEquipment(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { id } = req.params;
    await equipmentService.deleteEquipment(id);
    
    const response: ApiResponse = {
      success: true,
      message: '设备删除成功',
    };
    
    res.json(response);
  } catch (error) {
    next(error);
  }
}
