import { DeviceRepository } from '../repositories/device.repository';
import { Device } from '../models/device.model';
import { DeviceStatus } from '../types';
import { AppError } from '../middleware/error.middleware';

export class DeviceService {
  private deviceRepository: DeviceRepository;

  constructor() {
    this.deviceRepository = new DeviceRepository();
  }

  async createDevice(deviceData: {
    deviceCode: string;
    name: string;
    category?: string;
    location?: string;
    status?: DeviceStatus;
    description?: string;
  }): Promise<Device> {
    const existingDevice = await this.deviceRepository.findByDeviceCode(deviceData.deviceCode);
    if (existingDevice) {
      throw new AppError('Device with this code already exists', 400);
    }

    return this.deviceRepository.create(deviceData);
  }

  async getDevices(
    page: number,
    limit: number,
    filters?: { status?: DeviceStatus; category?: string; search?: string }
  ): Promise<{ devices: Device[]; total: number }> {
    return this.deviceRepository.findAll(page, limit, filters);
  }

  async getDeviceById(id: string): Promise<Device> {
    const device = await this.deviceRepository.findById(id);
    if (!device) {
      throw new AppError('Device not found', 404);
    }
    return device;
  }

  async updateDevice(id: string, deviceData: Partial<Device>): Promise<Device> {
    if (deviceData.deviceCode) {
      const existingDevice = await this.deviceRepository.findByDeviceCode(deviceData.deviceCode);
      if (existingDevice && existingDevice.id !== id) {
        throw new AppError('Device code already in use', 400);
      }
    }

    const updatedDevice = await this.deviceRepository.update(id, deviceData);
    if (!updatedDevice) {
      throw new AppError('Device not found', 404);
    }
    return updatedDevice;
  }

  async deleteDevice(id: string): Promise<void> {
    const success = await this.deviceRepository.delete(id);
    if (!success) {
      throw new AppError('Device not found', 404);
    }
  }

  async getDeviceStats() {
    return this.deviceRepository.getDeviceStats();
  }
}
