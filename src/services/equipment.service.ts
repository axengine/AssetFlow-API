import { prisma } from '../config/database';
import { Equipment, EquipmentStatus, Prisma } from '@prisma/client';
import { AppError, NotFoundError, ConflictError } from '../utils/error';
import { PaginationParams, PaginationMeta } from '../types';

// 创建设备
export async function createEquipment(data: {
  name: string;
  type: string;
  model?: string;
  serialNumber?: string;
  location?: string;
  purchaseDate?: string;
  warrantyExpiry?: string;
  description?: string;
}): Promise<Equipment> {
  // 检查序列号是否已存在
  if (data.serialNumber) {
    const existing = await prisma.equipment.findUnique({
      where: { serialNumber: data.serialNumber },
    });
    if (existing) {
      throw new ConflictError('设备序列号已存在');
    }
  }

  const equipment = await prisma.equipment.create({
    data: {
      name: data.name,
      type: data.type as Prisma.EnumEquipmentTypeFieldUpdateOperationsInput['set'],
      model: data.model,
      serialNumber: data.serialNumber,
      location: data.location,
      purchaseDate: data.purchaseDate ? new Date(data.purchaseDate) : undefined,
      warrantyExpiry: data.warrantyExpiry ? new Date(data.warrantyExpiry) : undefined,
      description: data.description,
    },
  });

  return equipment;
}

// 获取设备列表
export async function getEquipments(
  params: PaginationParams & { type?: string; status?: string; search?: string }
): Promise<{ data: Equipment[]; meta: PaginationMeta }> {
  const { page, limit, sortBy, sortOrder, type, status, search } = params;
  const skip = (page - 1) * limit;

  // 构建查询条件
  const where: Prisma.EquipmentWhereInput = {};
  
  if (type) {
    where.type = type as Prisma.EnumEquipmentTypeFilter;
  }
  
  if (status) {
    where.status = status as Prisma.EnumEquipmentStatusFilter;
  }
  
  if (search) {
    where.OR = [
      { name: { contains: search, mode: 'insensitive' } },
      { model: { contains: search, mode: 'insensitive' } },
      { serialNumber: { contains: search, mode: 'insensitive' } },
      { location: { contains: search, mode: 'insensitive' } },
    ];
  }

  // 构建排序
  const orderBy: Prisma.EquipmentOrderByWithRelationInput = {};
  if (sortBy) {
    orderBy[sortBy] = sortOrder;
  } else {
    orderBy.createdAt = 'desc';
  }

  // 并行查询数据和总数
  const [data, total] = await Promise.all([
    prisma.equipment.findMany({
      where,
      skip,
      take: limit,
      orderBy,
    }),
    prisma.equipment.count({ where }),
  ]);

  const totalPages = Math.ceil(total / limit);

  return {
    data,
    meta: {
      page,
      limit,
      total,
      totalPages,
    },
  };
}

// 获取单个设备
export async function getEquipmentById(id: string): Promise<Equipment> {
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
        },
      },
    },
  });

  if (!equipment) {
    throw new NotFoundError('设备不存在');
  }

  return equipment;
}

// 更新设备
export async function updateEquipment(
  id: string,
  data: {
    name?: string;
    type?: string;
    model?: string;
    serialNumber?: string;
    location?: string;
    status?: string;
    purchaseDate?: string;
    warrantyExpiry?: string;
    description?: string;
  }
): Promise<Equipment> {
  // 检查设备是否存在
  const existing = await prisma.equipment.findUnique({
    where: { id },
  });

  if (!existing) {
    throw new NotFoundError('设备不存在');
  }

  // 检查序列号是否冲突
  if (data.serialNumber && data.serialNumber !== existing.serialNumber) {
    const duplicate = await prisma.equipment.findUnique({
      where: { serialNumber: data.serialNumber },
    });
    if (duplicate) {
      throw new ConflictError('设备序列号已存在');
    }
  }

  const equipment = await prisma.equipment.update({
    where: { id },
    data: {
      name: data.name,
      type: data.type as Prisma.EnumEquipmentTypeFieldUpdateOperationsInput['set'],
      model: data.model,
      serialNumber: data.serialNumber,
      location: data.location,
      status: data.status as Prisma.EnumEquipmentStatusFieldUpdateOperationsInput['set'],
      purchaseDate: data.purchaseDate ? new Date(data.purchaseDate) : undefined,
      warrantyExpiry: data.warrantyExpiry ? new Date(data.warrantyExpiry) : undefined,
      description: data.description,
    },
  });

  return equipment;
}

// 删除设备
export async function deleteEquipment(id: string): Promise<void> {
  // 检查设备是否存在
  const existing = await prisma.equipment.findUnique({
    where: { id },
    include: {
      _count: {
        select: { workOrders: true },
      },
    },
  });

  if (!existing) {
    throw new NotFoundError('设备不存在');
  }

  // 检查是否有关联工单
  if (existing._count.workOrders > 0) {
    throw new AppError('该设备有关联工单，无法删除', 400);
  }

  await prisma.equipment.delete({
    where: { id },
  });
}

// 更新设备状态（内部使用）
export async function updateEquipmentStatus(
  id: string,
  status: EquipmentStatus
): Promise<void> {
  await prisma.equipment.update({
    where: { id },
    data: { status },
  });
}
