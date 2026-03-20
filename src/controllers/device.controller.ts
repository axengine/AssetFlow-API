import { Request, Response, NextFunction } from 'express';
import { DeviceService } from '../services/device.service';
import {
  createDeviceSchema,
  updateDeviceSchema,
  paginationSchema,
  validate,
} from '../utils/validation.utils';
import { AppError } from '../middleware/error.middleware';
import { DeviceStatus } from '../types';

export class DeviceController {
  private deviceService: DeviceService;

  constructor() {
    this.deviceService = new DeviceService();
  }

  createDevice = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const validation = validate(createDeviceSchema)(req.body);
      if (!validation.valid) {
        return next(new AppError(validation.errors?.join(', ') || 'Validation failed', 400));
      }

      const device = await this.deviceService.createDevice(validation.data!);
      res.status(201).json({
        status: 'success',
        data: { device },
      });
    } catch (error) {
      next(error);
    }
  };

  getDevices = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const paginationValidation = validate(paginationSchema)(req.query);
      if (!paginationValidation.valid) {
        return next(new AppError(paginationValidation.errors?.join(', ') || 'Validation failed', 400));
      }

      const { page, limit } = paginationValidation.data!;
      const filters = {
        status: req.query.status as DeviceStatus | undefined,
        category: req.query.category as string | undefined,
        search: req.query.search as string | undefined,
      };

      const { devices, total } = await this.deviceService.getDevices(page, limit, filters);

      res.status(200).json({
        status: 'success',
        data: {
          devices,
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

  getDeviceById = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;
      const deviceId = Array.isArray(id) ? id[0] : id;
      const device = await this.deviceService.getDeviceById(deviceId);

      res.status(200).json({
        status: 'success',
        data: { device },
      });
    } catch (error) {
      next(error);
    }
  };

  updateDevice = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;
      const deviceId = Array.isArray(id) ? id[0] : id;
      const validation = validate(updateDeviceSchema)(req.body);
      if (!validation.valid) {
        return next(new AppError(validation.errors?.join(', ') || 'Validation failed', 400));
      }

      const device = await this.deviceService.updateDevice(deviceId, validation.data!);

      res.status(200).json({
        status: 'success',
        data: { device },
      });
    } catch (error) {
      next(error);
    }
  };

  deleteDevice = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;
      const deviceId = Array.isArray(id) ? id[0] : id;
      await this.deviceService.deleteDevice(deviceId);

      res.status(204).json({
        status: 'success',
        data: null,
      });
    } catch (error) {
      next(error);
    }
  };

  getDeviceStats = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const stats = await this.deviceService.getDeviceStats();

      res.status(200).json({
        status: 'success',
        data: { stats },
      });
    } catch (error) {
      next(error);
    }
  };
}
