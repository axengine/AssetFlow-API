import { DeviceRepository, CreateDeviceInput, UpdateDeviceInput, DeviceQueryOptions } from '../repositories/deviceRepository';
import { Device, DeviceStatus } from '../types';
import { NotFoundError } from '../utils/errors';

export class DeviceService {
  private deviceRepository: DeviceRepository;

  constructor(deviceRepository: DeviceRepository) {
    this.deviceRepository = deviceRepository;
  }

  async createDevice(input: CreateDeviceInput): Promise<Device> {
    return await this.deviceRepository.create(input);
  }

  async getDeviceById(id: string): Promise<Device> {
    const device = await this.deviceRepository.findById(id);

    if (!device) {
      throw new NotFoundError('Device');
    }

    return device;
  }

  async getAllDevices(options: DeviceQueryOptions): Promise<{
    devices: Device[];
    total: number;
    page: number;
    limit: number;
    total_pages: number;
  }> {
    const { page = 1, limit = 10 } = options;
    const { devices, total } = await this.deviceRepository.findAll(options);

    return {
      devices,
      total,
      page,
      limit,
      total_pages: Math.ceil(total / limit),
    };
  }

  async updateDevice(id: string, input: UpdateDeviceInput): Promise<Device> {
    return await this.deviceRepository.update(id, input);
  }

  async deleteDevice(id: string): Promise<void> {
    await this.deviceRepository.delete(id);
  }

  async updateDeviceStatus(id: string, status: DeviceStatus): Promise<Device> {
    return await this.deviceRepository.updateStatus(id, status);
  }
}
