import { Repository } from 'typeorm';
import { Device } from '../models/device.model';
import { AppDataSource } from '../data-source';
import { DeviceStatus } from '../types';

export class DeviceRepository {
  private repository: Repository<Device>;

  constructor() {
    this.repository = AppDataSource.getRepository(Device);
  }

  async create(deviceData: Partial<Device>): Promise<Device> {
    const device = this.repository.create(deviceData);
    return this.repository.save(device);
  }

  async findAll(
    page: number,
    limit: number,
    filters?: { status?: DeviceStatus; category?: string; search?: string }
  ): Promise<{ devices: Device[]; total: number }> {
    const queryBuilder = this.repository.createQueryBuilder('device');

    if (filters?.status) {
      queryBuilder.andWhere('device.status = :status', { status: filters.status });
    }

    if (filters?.category) {
      queryBuilder.andWhere('device.category = :category', { category: filters.category });
    }

    if (filters?.search) {
      queryBuilder.andWhere(
        '(device.name ILIKE :search OR device.deviceCode ILIKE :search)',
        { search: `%${filters.search}%` }
      );
    }

    queryBuilder.skip((page - 1) * limit).take(limit);
    queryBuilder.orderBy('device.createdAt', 'DESC');

    const [devices, total] = await queryBuilder.getManyAndCount();

    return { devices, total };
  }

  async findById(id: string): Promise<Device | null> {
    return this.repository.findOne({ where: { id } });
  }

  async findByDeviceCode(deviceCode: string): Promise<Device | null> {
    return this.repository.findOne({ where: { deviceCode } });
  }

  async update(id: string, deviceData: Partial<Device>): Promise<Device | null> {
    await this.repository.update(id, deviceData);
    return this.findById(id);
  }

  async delete(id: string): Promise<boolean> {
    const result = await this.repository.delete(id);
    return result.affected !== null && result.affected !== undefined && result.affected > 0;
  }

  async getDeviceStats(): Promise<{
    total: number;
    normal: number;
    underMaintenance: number;
    outOfService: number;
  }> {
    const total = await this.repository.count();
    const normal = await this.repository.count({ where: { status: DeviceStatus.NORMAL } });
    const underMaintenance = await this.repository.count({
      where: { status: DeviceStatus.UNDER_MAINTENANCE },
    });
    const outOfService = await this.repository.count({
      where: { status: DeviceStatus.OUT_OF_SERVICE },
    });

    return { total, normal, underMaintenance, outOfService };
  }
}
