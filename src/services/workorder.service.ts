import { WorkOrderStatus, EquipmentStatus } from '@prisma/client';
import { prisma } from '../config/database';
import { NotFoundError, BadRequestError, ForbiddenError } from '../utils/errors';
import logger from '../utils/logger';
import type { PaginationParams, AuthenticatedUser } from '../types';
import type { CreateWorkOrderInput } from '../utils/validators';

export interface UpdateWorkOrderData {
  title?: string;
  description?: string;
  priority?: number;
}

export class WorkOrderService {
  async findAll(
    params: PaginationParams,
    filters?: {
      status?: WorkOrderStatus;
      equipmentId?: string;
      creatorId?: string;
      assigneeId?: string;
    }
  ) {
    const { page, limit, sortBy = 'createdAt', sortOrder = 'desc' } = params;
    const skip = (page - 1) * limit;

    const where: Record<string, unknown> = {};

    if (filters?.status) {
      where.status = filters.status;
    }
    if (filters?.equipmentId) {
      where.equipmentId = filters.equipmentId;
    }
    if (filters?.creatorId) {
      where.creatorId = filters.creatorId;
    }
    if (filters?.assigneeId) {
      where.assigneeId = filters.assigneeId;
    }

    const [workOrders, total] = await Promise.all([
      prisma.workOrder.findMany({
        where,
        skip,
        take: limit,
        orderBy: { [sortBy]: sortOrder },
        include: {
          equipment: {
            select: {
              id: true,
              name: true,
              location: true,
            },
          },
          creator: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
          assignee: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
      }),
      prisma.workOrder.count({ where }),
    ]);

    return {
      data: workOrders,
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findById(id: string) {
    const workOrder = await prisma.workOrder.findUnique({
      where: { id },
      include: {
        equipment: true,
        creator: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
          },
        },
        assignee: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
          },
        },
      },
    });

    if (!workOrder) {
      throw new NotFoundError('工单不存在');
    }

    return workOrder;
  }

  async create(data: CreateWorkOrderInput, creator: AuthenticatedUser) {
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
        priority: data.priority,
        equipmentId: data.equipmentId,
        creatorId: creator.id,
        status: WorkOrderStatus.PENDING,
      },
      include: {
        equipment: {
          select: {
            id: true,
            name: true,
            location: true,
          },
        },
        creator: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });

    logger.info('Work order created:', { workOrderId: workOrder.id, creatorId: creator.id });

    return workOrder;
  }

  async update(id: string, data: UpdateWorkOrderData, user: AuthenticatedUser) {
    const workOrder = await prisma.workOrder.findUnique({
      where: { id },
    });

    if (!workOrder) {
      throw new NotFoundError('工单不存在');
    }

    // 只有创建者或管理员可以更新工单
    if (workOrder.creatorId !== user.id && user.role !== 'ADMIN') {
      throw new ForbiddenError('您没有权限更新此工单');
    }

    // 已完成的工单不能更新
    if (workOrder.status === WorkOrderStatus.COMPLETED) {
      throw new BadRequestError('已完成的工单不能更新');
    }

    const updatedWorkOrder = await prisma.workOrder.update({
      where: { id },
      data,
      include: {
        equipment: {
          select: {
            id: true,
            name: true,
            location: true,
          },
        },
        creator: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        assignee: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });

    logger.info('Work order updated:', { workOrderId: id, updates: data });

    return updatedWorkOrder;
  }

  async assign(id: string, assigneeId: string, user: AuthenticatedUser) {
    const workOrder = await prisma.workOrder.findUnique({
      where: { id },
    });

    if (!workOrder) {
      throw new NotFoundError('工单不存在');
    }

    // 检查被指派人是否存在且是技术员
    const assignee = await prisma.user.findUnique({
      where: { id: assigneeId },
    });

    if (!assignee) {
      throw new NotFoundError('被指派的用户不存在');
    }

    if (assignee.role !== 'TECHNICIAN' && assignee.role !== 'ADMIN') {
      throw new BadRequestError('只能指派给技术员或管理员');
    }

    // 只有管理员可以指派工单
    if (user.role !== 'ADMIN') {
      throw new ForbiddenError('只有管理员可以指派工单');
    }

    // 已完成的工单不能重新指派
    if (workOrder.status === WorkOrderStatus.COMPLETED) {
      throw new BadRequestError('已完成的工单不能重新指派');
    }

    const updatedWorkOrder = await prisma.workOrder.update({
      where: { id },
      data: {
        assigneeId,
        status: WorkOrderStatus.ASSIGNED,
      },
      include: {
        equipment: {
          select: {
            id: true,
            name: true,
            location: true,
          },
        },
        creator: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        assignee: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });

    logger.info('Work order assigned:', { workOrderId: id, assigneeId });

    return updatedWorkOrder;
  }

  async updateStatus(id: string, status: WorkOrderStatus, user: AuthenticatedUser) {
    const workOrder = await prisma.workOrder.findUnique({
      where: { id },
    });

    if (!workOrder) {
      throw new NotFoundError('工单不存在');
    }

    // 验证状态流转
    this.validateStatusTransition(workOrder.status, status, user, workOrder);

    // 使用事务更新工单状态和设备状态
    const result = await prisma.$transaction(async (tx) => {
      const updateData: Record<string, unknown> = { status };

      if (status === WorkOrderStatus.COMPLETED) {
        updateData.completedAt = new Date();
      }

      const updatedWorkOrder = await tx.workOrder.update({
        where: { id },
        data: updateData,
        include: {
          equipment: true,
          creator: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
          assignee: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
      });

      // 更新设备状态
      if (status === WorkOrderStatus.IN_PROGRESS) {
        await tx.equipment.update({
          where: { id: workOrder.equipmentId },
          data: {
            status: EquipmentStatus.REPAIRING,
          },
        });
      } else if (status === WorkOrderStatus.COMPLETED) {
        await tx.equipment.update({
          where: { id: workOrder.equipmentId },
          data: {
            status: EquipmentStatus.NORMAL,
            lastMaintainedAt: new Date(),
          },
        });
      }

      return updatedWorkOrder;
    });

    logger.info('Work order status updated:', { workOrderId: id, status, updatedBy: user.id });

    return result;
  }

  async delete(id: string, user: AuthenticatedUser) {
    const workOrder = await prisma.workOrder.findUnique({
      where: { id },
    });

    if (!workOrder) {
      throw new NotFoundError('工单不存在');
    }

    // 只有创建者或管理员可以删除工单
    if (workOrder.creatorId !== user.id && user.role !== 'ADMIN') {
      throw new ForbiddenError('您没有权限删除此工单');
    }

    // 已完成的工单不能删除
    if (workOrder.status === WorkOrderStatus.COMPLETED) {
      throw new BadRequestError('已完成的工单不能删除');
    }

    await prisma.workOrder.delete({
      where: { id },
    });

    logger.info('Work order deleted:', { workOrderId: id, deletedBy: user.id });
  }

  private validateStatusTransition(
    currentStatus: WorkOrderStatus,
    newStatus: WorkOrderStatus,
    user: AuthenticatedUser,
    workOrder: { assigneeId: string | null; creatorId: string }
  ) {
    // 定义允许的状态流转
    const allowedTransitions: Record<WorkOrderStatus, WorkOrderStatus[]> = {
      [WorkOrderStatus.PENDING]: [WorkOrderStatus.ASSIGNED, WorkOrderStatus.CANCELLED],
      [WorkOrderStatus.ASSIGNED]: [WorkOrderStatus.IN_PROGRESS, WorkOrderStatus.CANCELLED],
      [WorkOrderStatus.IN_PROGRESS]: [WorkOrderStatus.COMPLETED, WorkOrderStatus.CANCELLED],
      [WorkOrderStatus.COMPLETED]: [],
      [WorkOrderStatus.CANCELLED]: [],
    };

    const allowed = allowedTransitions[currentStatus];

    if (!allowed.includes(newStatus)) {
      throw new BadRequestError(
        `不能从 ${currentStatus} 状态变更为 ${newStatus} 状态`
      );
    }

    // 权限检查
    if (newStatus === WorkOrderStatus.IN_PROGRESS) {
      // 只有被指派人或管理员可以开始维修
      if (workOrder.assigneeId !== user.id && user.role !== 'ADMIN') {
        throw new ForbiddenError('只有被指派的技术员可以开始维修');
      }
    }

    if (newStatus === WorkOrderStatus.COMPLETED) {
      // 只有被指派人或管理员可以完成工单
      if (workOrder.assigneeId !== user.id && user.role !== 'ADMIN') {
        throw new ForbiddenError('只有被指派的技术员可以完成工单');
      }
    }

    if (newStatus === WorkOrderStatus.CANCELLED) {
      // 只有创建者或管理员可以取消工单
      if (workOrder.creatorId !== user.id && user.role !== 'ADMIN') {
        throw new ForbiddenError('只有工单创建者可以取消工单');
      }
    }
  }
}

export const workOrderService = new WorkOrderService();
