import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { UserRole } from '@prisma/client';
import { prisma } from '../config/database';
import { config } from '../config';
import { BadRequestError, UnauthorizedError, ConflictError } from '../utils/errors';
import logger from '../utils/logger';
import type { RegisterInput, LoginInput } from '../utils/validators';

export interface AuthResponse {
  user: {
    id: string;
    email: string;
    name: string;
    role: UserRole;
    phone: string | null;
  };
  token: string;
}

export class AuthService {
  async register(data: RegisterInput): Promise<AuthResponse> {
    const { email, password, name, phone } = data;

    // 检查邮箱是否已存在
    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      throw new ConflictError('该邮箱已被注册');
    }

    // 加密密码
    const hashedPassword = await bcrypt.hash(password, 10);

    // 创建用户
    const user = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        name,
        phone,
        role: UserRole.REQUESTER, // 默认角色为申请人
      },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        phone: true,
      },
    });

    // 生成 JWT
    const token = this.generateToken(user.id, user.email, user.role);

    logger.info('User registered:', { userId: user.id, email: user.email });

    return {
      user,
      token,
    };
  }

  async login(data: LoginInput): Promise<AuthResponse> {
    const { email, password } = data;

    // 查找用户
    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      throw new UnauthorizedError('邮箱或密码错误');
    }

    // 验证密码
    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      throw new UnauthorizedError('邮箱或密码错误');
    }

    // 生成 JWT
    const token = this.generateToken(user.id, user.email, user.role);

    logger.info('User logged in:', { userId: user.id, email: user.email });

    return {
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        phone: user.phone,
      },
      token,
    };
  }

  async getCurrentUser(userId: string): Promise<Omit<AuthResponse['user'], 'role'> & { role: UserRole }> {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        phone: true,
      },
    });

    if (!user) {
      throw new UnauthorizedError('用户不存在');
    }

    return user;
  }

  private generateToken(userId: string, email: string, role: UserRole): string {
    return jwt.sign(
      { userId, email, role },
      config.jwt.secret,
      { expiresIn: config.jwt.expiresIn }
    );
  }
}

export const authService = new AuthService();
