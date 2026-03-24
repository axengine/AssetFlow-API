import { prisma } from '../config/database';
import { WorkOrder, WorkOrderStatus, EquipmentStatus, UserRole, Prisma } from '@prisma/client';
import { AppError, NotFoundError, ForbiddenError } from '../utils/error';
import { PaginationParams, PaginationMeta } from '../types';
import { updateEquipmentStatus } from './equipment.service';

// 工单状态流转规则
const statusTransitions: Record<WorkOrderStatus, { allowedRoles: UserRole[]; nextStatuses: WorkOrderStatus[] }> = {
  PENDING: {
    allowedRoles: [UserRole.ADMIN, UserRole.TECHNICIAN],
    nextStatuses: ['ASSIGNED', 'CANCELLED'],
  },
  ASSIGNED: {
    allowedRoles: [UserRole.ADMIN, UserRole.TECHNICIAN],
    nextStatuses: ['IN_PROGRESS', 'CANCELLED'],
  },
  IN_PROGRESS: {
    allowedRoles: [UserRole.ADMIN, UserRole.TECHNICIAN],
    nextStatuses: ['COMPLETED'],
  },
  COMPLETED: {
    allowedRoles: [],
    nextStatuses: [],
  },
  CANCELLED: {
    allowedRoles: [],
    nextStatuses: [],
  },
};

// 创建工单
export async function createWorkOrder(
  data: {
    title: string;
    description: string;
    priority: string;
    equipmentId: string;
  },
  userId: string
): Promise<WorkOrder> {
  // 检查设备是否存在
  const equipment = await prisma.equipment.findUnique({
    where: { id: data.equipmentId },
  });

  if (!equipment) {
    throw new NotFoundError('设备不存在');
  }

  const workOrder = await prisma.workOrder.create({
    data: {
      title: data.title,
      description: data.description,
      priority: data.priority as Prisma.EnumPriorityFieldUpdateOperationsInput['set'],
      equipmentId: data.equipmentId,
      createdById: userId,
      status: 'PENDING',
    },
    include: {
      equipment: true,
      createdBy: {
        select: { id: true, name: true, email: true },
      },
    },
  });

  return workOrder;
}

// 获取工单列表
export async function getWorkOrders(
  params: PaginationParams & { status?: string; priority?: string; equipmentId?: string; myWorkOrders?: boolean },
  userId: string,
  userRole: UserRole
): Promise<{ data: WorkOrder[]; meta: PaginationMeta }> {
  const { page, limit, sortBy, sortOrder, status, priority, equipmentId, myWorkOrders } = params;
  const skip = (page - 1) * limit;

  // 构建查询条件
  const where: Prisma.WorkOrderWhereInput = {};
  
  if (status) {
    where.status = status as Prisma.EnumWorkOrderStatusFilter;
  }
  
  if (priority) {
    where.priority = priority as Prisma.EnumPriorityFilter;
  }
  
  if (equipmentId) {
    where.equipmentId = equipmentId;
  }

  // 根据角色过滤
  if (userRole === UserRole.REQUESTER) {
    where.createdById = userId;
  } else if (myWorkOrders && userRole === UserRole.TECHNICIAN) {
    where.assignedToId = userId;
  }

  // 构建排序
  const orderBy: Prisma.WorkOrderOrderByWithRelationInput = {};
  if (sortBy) {
    orderBy[sortBy] = sortOrder;
  } else {
    orderBy.createdAt = 'desc';
  }

  // 并行查询数据和总数
  const [data, total] = await Promise.all([
    prisma.workOrder.findMany({
      where,
      skip,
      take: limit,
      orderBy,
      include: {
        equipment: {
          select: { id: true, name: true, type: true, location: true },
        },
        createdBy: {
          select: { id: true, name: true, email: true },
        },
        assignedTo: {
          select: { id: true, name: true, email: true },
        },
      },
    }),
    prisma.workOrder.count({ where }),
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

// 获取单个工单
export async function getWorkOrderById(id: string): Promise<WorkOrder> {
  const workOrder = await prisma.workOrder.findUnique({
    where: { id },
    include: {
      equipment: true,
      createdBy: {
        select: { id: true, name: true, email: true, phone: true },
      },
      assignedTo: {
        select: { id: true, name: true, email: true, phone: true },
      },
    },
  });

  if (!workOrder) {
    throw new NotFoundError('工单不存在');
  }

  return workOrder;
}

// 更新工单
export async function updateWorkOrder(
  id: string,
  data: {
    title?: string;
    description?: string;
    priority?: string;
  },
  userId: string,
  userRole: UserRole
): Promise<WorkOrder> {
  const workOrder = await prisma.workOrder.findUnique({
    where: { id },
  });

  if (!workOrder) {
    throw new NotFoundError('工单不存在');
  }

  // 检查权限：只有创建者、管理员或技术员可以修改
  if (userRole === UserRole.REQUESTER && workOrder.createdById !== userId) {
    throw new ForbiddenError('无权修改此工单');
  }

  // 已完成的工单不能修改
  if (workOrder.status === 'COMPLETED' || workOrder.status === 'CANCELLED') {
    throw new AppError('已完成的工单不能修改', 400);
  }

  const updated = await prisma.workOrder.update({
    where: { id },
    data: {
      title: data.title,
      description: data.description,
      priority: data.priority as Prisma.EnumPriorityFieldUpdateOperationsInput['set'],
    },
    include: {
      equipment: {
        select: { id: true, name: true, type: true, location: true },
      },
      createdBy: {
        select: { id: true, name: true, email: true },
      },
      assignedTo: {
        select: { id: true, name: true, email: true },
      },
    },
  });

  return updated;
}

// 指派工单
export async function assignWorkOrder(
  id: string,
  technicianId: string,
  userRole: UserRole
): Promise<WorkOrder> {
  // 检查权限
  if (![UserRole.ADMIN, UserRole.TECHNICIAN].includes(userRole)) {
    throw new ForbiddenError('无权指派工单');
  }

  const workOrder = await prisma.workOrder.findUnique({
    where: { id },
  });

  if (!workOrder) {
    throw new NotFoundError('工单不存在');
  }

  // 检查工单状态
  if (workOrder.status !== 'PENDING') {
    throw new AppError('只能指派待处理的工单', 400);
  }

  // 检查技术员是否存在
  const technician = await prisma.user.findUnique({
    where: { id: technicianId, role: UserRole.TECHNICIAN, status: 'ACTIVE' },
  });

  if (!technician) {
    throw new NotFoundError('技术员不存在或不可用');
  }

  const updated = await prisma.workOrder.update({
    where: { id },
    data: {
      assignedToId: technicianId,
      status: 'ASSIGNED',
    },
    include: {
      equipment: {
        select: { id: true, name: true, type: true, location: true },
      },
      createdBy: {
        select: { id: true, name: true, email: true },
      },
      assignedTo: {
        select: { id: true, name: true, email: true },
      },
    },
  });

  return updated;
}

// 开始维修
export async function startWorkOrder(
  id: string,
  userId: string,
  userRole: UserRole
): Promise<WorkOrder> {
  const workOrder = await prisma.workOrder.findUnique({
    where: { id },
  });

  if (!workOrder) {
    throw new NotFoundError('工单不存在');
  }

  // 检查权限
  if (userRole === UserRole.TECHNICIAN && workOrder.assignedToId !== userId) {
    throw new ForbiddenError('无权操作此工单');
  }

  if (workOrder.status !== 'ASSIGNED') {
    throw new AppError('只能开始已指派的工单', 400);
  }

  // 使用事务更新工单状态和设备状态
  const updated = await prisma.$transaction(async (tx) => {
    // 更新工单
    const order = await tx.workOrder.update({
      where: { id },
      data: {
        status: 'IN_PROGRESS',
        startedAt: new Date(),
      },
      include: {
        equipment: {
          select: { id: true, name: true, type: true, location: true },
        },
        createdBy: {
          select: { id: true, name: true, email: true },
        },
        assignedTo: {
          select: { id: true, name: true, email: true },
        },
      },
    });

    // 更新设备状态为维修中
    await tx.equipment.update({
      where: { id: workOrder.equipmentId },
      data: { status: 'REPAIRING' },
    });

    return order;
  });

  return updated;
}

// 完成工单
export async function completeWorkOrder(
  id: string,
  data: {
    solution: string;
    cost?: number;
  },
  userId: string,
  userRole: UserRole
): Promise<WorkOrder> {
  const workOrder = await prisma.workOrder.findUnique({
    where: { id },
  });

  if (!workOrder) {
    throw new NotFoundError('工单不存在');
  }

  // 检查权限
  if (userRole === UserRole.TECHNICIAN && workOrder.assignedToId !== userId) {
    throw new ForbiddenError('无权操作此工单');
  }

  if (workOrder.status !== 'IN_PROGRESS') {
    throw new AppError('只能完成进行中的工单', 400);
  }

  // 使用事务完成工单并更新设备状态
  const updated = await prisma.$transaction(async (tx) => {
    // 更新工单
    const order = await tx.workOrder.update({
      where: { id },
      data: {
        status: 'COMPLETED',
        solution: data.solution,
        cost: data.cost,
        completedAt: new Date(),
      },
      include: {
        equipment: {
          select: { id: true, name: true, type: true, location: true },
        },
        createdBy: {
          select: { id: true, name: true, email: true },
        },
        assignedTo: {
          select: { id: true, name: true, email: true },
        },
      },
    });

    // 更新设备状态为正常，并更新维保日期
    await tx.equipment.update({
      where: { id: workOrder.equipmentId },
      data: {
        status: 'NORMAL',
        lastMaintenance: new Date(),
      },
    });

    return order;
  });

  return updated;
}

// 取消工单
export async function cancelWorkOrder(
  id: string,
  userId: string,
  userRole: UserRole
): Promise<WorkOrder> {
  const workOrder = await prisma.workOrder.findUnique({
    where: { id },
  });

  if (!workOrder) {
    throw new NotFoundError('工单不存在');
  }

  // 检查权限
  if (userRole === UserRole.REQUESTER && workOrder.createdById !== userId) {
    throw new ForbiddenError('无权取消此工单');
  }

  if (!['PENDING', 'ASSIGNED'].includes(workOrder.status)) {
    throw new AppError('只能取消待处理或已指派的工单', 400);
  }

  const updated = await prisma.$transaction(async (tx) => {
    // 更新工单
    const order = await tx.workOrder.update({
      where: { id },
      data: {
        status: 'CANCELLED',
      },
      include: {
        equipment: {
          select: { id: true, name: true, type: true, location: true },
        },
        createdBy: {
          select: { id: true, name: true, email: true },
        },
        assignedTo: {
          select: { id: true, name: true, email: true },
        },
      },
    });

    // 如果设备在维修中，恢复为正常状态
    if (workOrder.status === 'ASSIGNED') {
      await tx.equipment.update({
        where: { id: workOrder.equipmentId },
        data: { status: 'NORMAL' },
      });
    }

    return order;
  });

  return updated;
}

// 删除工单 - 仅管理员
export async function deleteWorkOrder(id: string): Promise<void> {
  const workOrder = await prisma.workOrder.findUnique({
    where: { id },
  });

  if (!workOrder) {
    throw new NotFoundError('工单不存在');
  }

  await prisma.workOrder.delete({
    where: { id },
  });
}
