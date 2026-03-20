import bcrypt from 'bcryptjs';
import { UserRole } from '@prisma/client';
import { prisma } from '../config/database';
import { NotFoundError, ConflictError, BadRequestError } from '../utils/errors';
import logger from '../utils/logger';
import type { PaginationParams } from '../types';

export interface UpdateUserData {
  name?: string;
  phone?: string;
  role?: UserRole;
}

export class UserService {
  async findAll(params: PaginationParams) {
    const { page, limit, sortBy = 'createdAt', sortOrder = 'desc' } = params;
    const skip = (page - 1) * limit;

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        skip,
        take: limit,
        orderBy: { [sortBy]: sortOrder },
        select: {
          id: true,
          email: true,
          name: true,
          role: true,
          phone: true,
          createdAt: true,
          updatedAt: true,
        },
      }),
      prisma.user.count(),
    ]);

    return {
      data: users,
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findById(id: string) {
    const user = await prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        phone: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    if (!user) {
      throw new NotFoundError('用户不存在');
    }

    return user;
  }

  async update(id: string, data: UpdateUserData) {
    // 检查用户是否存在
    const existingUser = await prisma.user.findUnique({
      where: { id },
    });

    if (!existingUser) {
      throw new NotFoundError('用户不存在');
    }

    const updatedUser = await prisma.user.update({
      where: { id },
      data,
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        phone: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    logger.info('User updated:', { userId: id, updates: data });

    return updatedUser;
  }

  async delete(id: string) {
    // 检查用户是否存在
    const existingUser = await prisma.user.findUnique({
      where: { id },
    });

    if (!existingUser) {
      throw new NotFoundError('用户不存在');
    }

    // 检查用户是否有未完成的工单
    const pendingWorkOrders = await prisma.workOrder.count({
      where: {
        OR: [
          { creatorId: id, status: { not: 'COMPLETED' } },
          { assigneeId: id, status: { not: 'COMPLETED' } },
        ],
      },
    });

    if (pendingWorkOrders > 0) {
      throw new BadRequestError('该用户有未完成的工单，无法删除');
    }

    await prisma.user.delete({
      where: { id },
    });

    logger.info('User deleted:', { userId: id });
  }

  async changePassword(userId: string, oldPassword: string, newPassword: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundError('用户不存在');
    }

    // 验证旧密码
    const isOldPasswordValid = await bcrypt.compare(oldPassword, user.password);

    if (!isOldPasswordValid) {
      throw new BadRequestError('原密码错误');
    }

    // 加密新密码
    const hashedNewPassword = await bcrypt.hash(newPassword, 10);

    await prisma.user.update({
      where: { id: userId },
      data: { password: hashedNewPassword },
    });

    logger.info('Password changed:', { userId });
  }
}

export const userService = new UserService();
