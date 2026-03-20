import { Response, NextFunction } from 'express';
import { EquipmentService } from '../services/equipment.service';
import { AuthRequest } from '../middleware/auth.middleware';
import { EquipmentStatus } from '../models/enums';

export class EquipmentController {
  private equipmentService: EquipmentService;

  constructor() {
    this.equipmentService = new EquipmentService();
  }

  createEquipment = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
  ) => {
    try {
      const equipment = await this.equipmentService.createEquipment(req.body);
      res.status(201).json({
        success: true,
        message: 'Equipment created successfully',
        data: { equipment },
      });
    } catch (error) {
      next(error);
    }
  };

  getAllEquipment = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
  ) => {
    try {
      const page = Number(req.query.page) || 1;
      const limit = Number(req.query.limit) || 10;
      const status = req.query.status as EquipmentStatus | undefined;
      const result = await this.equipmentService.findAll(page, limit, status);
      res.status(200).json({
        success: true,
        message: 'Equipment retrieved successfully',
        data: {
          equipments: result.equipments,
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

  getEquipmentById = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
  ) => {
    try {
      const equipment = await this.equipmentService.findById(req.params.id as string);
      res.status(200).json({
        success: true,
        message: 'Equipment retrieved successfully',
        data: { equipment },
      });
    } catch (error) {
      next(error);
    }
  };

  updateEquipment = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
  ) => {
    try {
      const equipment = await this.equipmentService.updateEquipment(
        req.params.id as string,
        req.body
      );
      res.status(200).json({
        success: true,
        message: 'Equipment updated successfully',
        data: { equipment },
      });
    } catch (error) {
      next(error);
    }
  };

  deleteEquipment = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
  ) => {
    try {
      await this.equipmentService.deleteEquipment(req.params.id as string);
      res.status(200).json({
        success: true,
        message: 'Equipment deleted successfully',
      });
    } catch (error) {
      next(error);
    }
  };
}