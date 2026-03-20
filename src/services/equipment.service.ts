import { Repository } from 'typeorm';
import { AppDataSource } from '../data-source';
import { Equipment } from '../models/Equipment';
import { AppError } from '../middleware/error.middleware';
import { CreateEquipmentInput, UpdateEquipmentInput } from '../validators/equipment.validators';
import { EquipmentStatus } from '../models/enums';

export class EquipmentService {
  private equipmentRepository: Repository<Equipment>;

  constructor() {
    this.equipmentRepository = AppDataSource.getRepository(Equipment);
  }

  async createEquipment(input: CreateEquipmentInput): Promise<Equipment> {
    const existingEquipment = await this.equipmentRepository.findOne({
      where: { equipmentCode: input.equipmentCode },
    });

    if (existingEquipment) {
      throw new AppError('Equipment with this code already exists', 409);
    }

    const equipment = this.equipmentRepository.create(input);
    return this.equipmentRepository.save(equipment);
  }

  async findAll(
    page = 1,
    limit = 10,
    status?: EquipmentStatus
  ): Promise<{ equipments: Equipment[]; total: number }> {
    const where = status ? { status } : {};

    const [equipments, total] = await this.equipmentRepository.findAndCount({
      where,
      skip: (page - 1) * limit,
      take: limit,
      order: { createdAt: 'DESC' },
    });

    return { equipments, total };
  }

  async findById(id: string): Promise<Equipment> {
    const equipment = await this.equipmentRepository.findOne({
      where: { id },
      relations: ['workOrders'],
    });

    if (!equipment) {
      throw new AppError('Equipment not found', 404);
    }

    return equipment;
  }

  async updateEquipment(id: string, input: UpdateEquipmentInput): Promise<Equipment> {
    const equipment = await this.findById(id);

    if (input.equipmentCode) {
      const existingEquipment = await this.equipmentRepository.findOne({
        where: { equipmentCode: input.equipmentCode },
      });

      if (existingEquipment && existingEquipment.id !== id) {
        throw new AppError('Equipment code already in use', 409);
      }
    }

    Object.assign(equipment, input);
    return this.equipmentRepository.save(equipment);
  }

  async deleteEquipment(id: string): Promise<void> {
    const result = await this.equipmentRepository.delete(id);

    if (result.affected === 0) {
      throw new AppError('Equipment not found', 404);
    }
  }

  async updateStatus(id: string, status: EquipmentStatus): Promise<Equipment> {
    const equipment = await this.findById(id);
    equipment.status = status;
    return this.equipmentRepository.save(equipment);
  }
}