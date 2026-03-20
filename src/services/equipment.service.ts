import { EquipmentStatus } from '@prisma/client';
import { prisma } from '../config/database';
import { NotFoundError, ConflictError, BadRequestError } from '../utils/errors';
import logger from '../utils/logger';
import type { PaginationParams } from '../types';
import type { CreateEquipmentInput } from '../utils/validators';

export interface UpdateEquipmentData {
  name?: string;
  model?: string;
  serialNumber?: string;
  location?: string;
  description?: string;
}

export class EquipmentService {
  async findAll(params: PaginationParams, filters?: { status?: EquipmentStatus; search?: string }) {
    const { page, limit, sortBy = 'createdAt', sortOrder = 'desc' } = params;
    const skip = (page - 1) * limit;

    const where: Record<string, unknown> = {};

    if (filters?.status) {
      where.status = filters.status;
    }

    if (filters?.search) {
      where.OR = [
        { name: { contains: filters.search, mode: 'insensitive' } },
        { model: { contains: filters.search, mode: 'insensitive' } },
        { serialNumber: { contains: filters.search, mode: 'insensitive' } },
        { location: { contains: filters.search, mode: 'insensitive' } },
      ];
    }

    const [equipment, total] = await Promise.all([
      prisma.equipment.findMany({
        where,
        skip,
        take: limit,
        orderBy: { [sortBy]: sortOrder },
        include: {
          _count: {
            select: { workOrders: true },
          },
        },
      }),
      prisma.equipment.count({ where }),
    ]);

    return {
      data: equipment.map((item) => ({
        ...item,
        workOrderCount: item._count.workOrders,
        _count: undefined,
      })),
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findById(id: string) {
    const equipment = await prisma.equipment.findUnique({
      where: { id },
      include: {
        workOrders: {
          orderBy: { createdAt: 'desc' },
          take: 5,
          select: {
            id: true,
            title: true,
            status: true,
            priority: true,
            createdAt: true,
            completedAt: true,
          },
        },
      },
    });

    if (!equipment) {
      throw new NotFoundError('设备不存在');
    }

    return equipment;
  }

  async create(data: CreateEquipmentInput) {
    // 检查序列号是否已存在
    if (data.serialNumber) {
      const existingEquipment = await prisma.equipment.findUnique({
        where: { serialNumber: data.serialNumber },
      });

      if (existingEquipment) {
        throw new ConflictError('该序列号已被使用');
      }
    }

    const equipment = await prisma.equipment.create({
      data: {
        name: data.name,
        model: data.model,
        serialNumber: data.serialNumber,
        location: data.location,
        description: data.description,
        status: EquipmentStatus.NORMAL,
      },
    });

    logger.info('Equipment created:', { equipmentId: equipment.id, name: equipment.name });

    return equipment;
  }

  async update(id: string, data: UpdateEquipmentData) {
    // 检查设备是否存在
    const existingEquipment = await prisma.equipment.findUnique({
      where: { id },
    });

    if (!existingEquipment) {
      throw new NotFoundError('设备不存在');
    }

    // 检查序列号是否与其他设备冲突
    if (data.serialNumber && data.serialNumber !== existingEquipment.serialNumber) {
      const duplicateEquipment = await prisma.equipment.findUnique({
        where: { serialNumber: data.serialNumber },
      });

      if (duplicateEquipment) {
        throw new ConflictError('该序列号已被使用');
      }
    }

    const updatedEquipment = await prisma.equipment.update({
      where: { id },
      data,
    });

    logger.info('Equipment updated:', { equipmentId: id, updates: data });

    return updatedEquipment;
  }

  async delete(id: string) {
    // 检查设备是否存在
    const existingEquipment = await prisma.equipment.findUnique({
      where: { id },
      include: {
        _count: {
          select: { workOrders: true },
        },
      },
    });

    if (!existingEquipment) {
      throw new NotFoundError('设备不存在');
    }

    // 检查设备是否有关联的工单
    if (existingEquipment._count.workOrders > 0) {
      throw new BadRequestError('该设备有关联的工单，无法删除');
    }

    await prisma.equipment.delete({
      where: { id },
    });

    logger.info('Equipment deleted:', { equipmentId: id });
  }

  async updateStatus(id: string, status: EquipmentStatus) {
    const equipment = await prisma.equipment.findUnique({
      where: { id },
    });

    if (!equipment) {
      throw new NotFoundError('设备不存在');
    }

    const updatedEquipment = await prisma.equipment.update({
      where: { id },
      data: { status },
    });

    logger.info('Equipment status updated:', { equipmentId: id, status });

    return updatedEquipment;
  }
}

export const equipmentService = new EquipmentService();
