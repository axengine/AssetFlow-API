import { Response, NextFunction } from 'express';
import { AuthenticatedRequest, ApiResponse } from '../types/express';
import { DeviceService } from '../services/deviceService';
import { Device, DeviceStatus } from '../types';

export class DeviceController {
  private deviceService: DeviceService;

  constructor(deviceService: DeviceService) {
    this.deviceService = deviceService;
  }

  createDevice = async (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const device = await this.deviceService.createDevice(req.body);

      const response: ApiResponse<Device> = {
        success: true,
        data: device,
        message: 'Device created successfully',
      };

      res.status(201).json(response);
    } catch (error) {
      next(error);
    }
  };

  getDeviceById = async (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const device = await this.deviceService.getDeviceById(req.params.id);

      const response: ApiResponse<Device> = {
        success: true,
        data: device,
      };

      res.status(200).json(response);
    } catch (error) {
      next(error);
    }
  };

  getAllDevices = async (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const page = parseInt(req.query.page as string, 10) || 1;
      const limit = parseInt(req.query.limit as string, 10) || 10;
      const status = req.query.status as DeviceStatus | undefined;
      const location = req.query.location as string | undefined;
      const search = req.query.search as string | undefined;

      const result = await this.deviceService.getAllDevices({
        page,
        limit,
        status,
        location,
        search,
      });

      const response: ApiResponse<{
        devices: Device[];
        total: number;
        page: number;
        limit: number;
        total_pages: number;
      }> = {
        success: true,
        data: result,
      };

      res.status(200).json(response);
    } catch (error) {
      next(error);
    }
  };

  updateDevice = async (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const device = await this.deviceService.updateDevice(req.params.id, req.body);

      const response: ApiResponse<Device> = {
        success: true,
        data: device,
        message: 'Device updated successfully',
      };

      res.status(200).json(response);
    } catch (error) {
      next(error);
    }
  };

  deleteDevice = async (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      await this.deviceService.deleteDevice(req.params.id);

      const response: ApiResponse = {
        success: true,
        message: 'Device deleted successfully',
      };

      res.status(200).json(response);
    } catch (error) {
      next(error);
    }
  };
}
