import { Request, Response, NextFunction, Router } from 'express';
import * as equipmentService from '../services/equipment.service';
import { authenticate, authorize } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { createEquipmentSchema, updateEquipmentSchema } from '../validators/equipment.validator';
import { UserRole } from '../types';
import { getQueryParam, getQueryParamAsNumber, getQueryParamAsEnum } from '../utils/query';
import { EquipmentStatus } from '../types';

const router = Router();

const createEquipment = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const equipment = await equipmentService.createEquipment(req.body);
    res.status(201).json({
      success: true,
      data: equipment,
    });
  } catch (error) {
    next(error);
  }
};

const getEquipmentById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const equipment = await equipmentService.getEquipmentById(req.params.id);
    res.json({
      success: true,
      data: equipment,
    });
  } catch (error) {
    next(error);
  }
};

const getAllEquipment = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const page = getQueryParamAsNumber(req, 'page', 1);
    const limit = getQueryParamAsNumber(req, 'limit', 10);
    const status = getQueryParamAsEnum(req, 'status', Object.values(EquipmentStatus));
    const category = getQueryParam(req, 'category');
    const search = getQueryParam(req, 'search');
    
    const result = await equipmentService.getAllEquipment(page, limit, status, category, search);
    res.json({
      success: true,
      data: result.equipment,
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

const updateEquipment = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const equipment = await equipmentService.updateEquipment(req.params.id, req.body);
    res.json({
      success: true,
      data: equipment,
    });
  } catch (error) {
    next(error);
  }
};

const deleteEquipment = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    await equipmentService.deleteEquipment(req.params.id);
    res.json({
      success: true,
      message: 'Equipment deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

router.post(
  '/',
  authenticate,
  authorize(UserRole.ADMIN, UserRole.TECHNICIAN),
  validate(createEquipmentSchema),
  createEquipment
);

router.get(
  '/',
  authenticate,
  getAllEquipment
);

router.get(
  '/:id',
  authenticate,
  getEquipmentById
);

router.put(
  '/:id',
  authenticate,
  authorize(UserRole.ADMIN, UserRole.TECHNICIAN),
  validate(updateEquipmentSchema),
  updateEquipment
);

router.delete(
  '/:id',
  authenticate,
  authorize(UserRole.ADMIN),
  deleteEquipment
);

export default router;
