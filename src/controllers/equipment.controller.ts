import { Request, Response, NextFunction } from 'express';
import { equipmentService } from '../services/equipment.service';
import { AuthenticatedRequest, PaginationParams } from '../types';
import { createEquipmentSchema, updateEquipmentSchema, paginationSchema } from '../utils/validators';
import { EquipmentStatus } from '@prisma/client';

export class EquipmentController {
  async getAll(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const query = paginationSchema.parse(req.query);
      const params: PaginationParams = {
        page: Number(query.page) || 1,
        limit: Number(query.limit) || 10,
        sortBy: query.sortBy,
        sortOrder: query.sortOrder,
      };

      const filters: { status?: EquipmentStatus; search?: string } = {};

      if (req.query.status) {
        filters.status = req.query.status as EquipmentStatus;
      }
      if (req.query.search) {
        filters.search = req.query.search as string;
      }

      const result = await equipmentService.findAll(params, filters);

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
      const equipment = await equipmentService.findById(id);

      res.json({
        success: true,
        data: equipment,
      });
    } catch (error) {
      next(error);
    }
  }

  async create(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const validatedData = createEquipmentSchema.parse(req.body);
      const equipment = await equipmentService.create(validatedData);

      res.status(201).json({
        success: true,
        data: equipment,
      });
    } catch (error) {
      next(error);
    }
  }

  async update(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;
      const validatedData = updateEquipmentSchema.parse(req.body);
      const equipment = await equipmentService.update(id, validatedData);

      res.json({
        success: true,
        data: equipment,
      });
    } catch (error) {
      next(error);
    }
  }

  async delete(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;
      await equipmentService.delete(id);

      res.status(204).send();
    } catch (error) {
      next(error);
    }
  }

  async updateStatus(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;
      const { status } = req.body;

      if (!status || !Object.values(EquipmentStatus).includes(status)) {
        res.status(400).json({
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: '无效的设备状态',
          },
        });
        return;
      }

      const equipment = await equipmentService.updateStatus(id, status as EquipmentStatus);

      res.json({
        success: true,
        data: equipment,
      });
    } catch (error) {
      next(error);
    }
  }
}

export const equipmentController = new EquipmentController();
