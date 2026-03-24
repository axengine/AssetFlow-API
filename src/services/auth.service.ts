import { prisma } from '../config/database';
import { User, UserRole } from '@prisma/client';
import { hashPassword, verifyPassword } from '../utils/password';
import { generateAccessToken, generateRefreshToken } from '../utils/jwt';
import { RegisterRequest, LoginRequest } from '../types';
import { AppError } from '../utils/error';

// 注册服务
export async function register(data: RegisterRequest): Promise<{ user: Omit<User, 'password'>; accessToken: string; refreshToken: string }> {
  // 检查邮箱是否已存在
  const existingUser = await prisma.user.findUnique({
    where: { email: data.email },
  });

  if (existingUser) {
    throw new AppError('邮箱已被注册', 409);
  }

  // 哈希密码
  const hashedPassword = await hashPassword(data.password);

  // 创建用户
  const user = await prisma.user.create({
    data: {
      email: data.email,
      password: hashedPassword,
      name: data.name,
      phone: data.phone,
      role: UserRole.REQUESTER, // 默认角色为申请人
    },
  });

  // 生成令牌
  const tokenPayload = {
    userId: user.id,
    email: user.email,
    role: user.role,
  };

  const accessToken = generateAccessToken(tokenPayload);
  const refreshToken = generateRefreshToken(tokenPayload);

  // 移除密码字段
  const { password: _, ...userWithoutPassword } = user;

  return {
    user: userWithoutPassword,
    accessToken,
    refreshToken,
  };
}

// 登录服务
export async function login(data: LoginRequest): Promise<{ user: Omit<User, 'password'>; accessToken: string; refreshToken: string }> {
  // 查找用户
  const user = await prisma.user.findUnique({
    where: { email: data.email },
  });

  if (!user) {
    throw new AppError('邮箱或密码错误', 401);
  }

  // 验证密码
  const isPasswordValid = await verifyPassword(data.password, user.password);

  if (!isPasswordValid) {
    throw new AppError('邮箱或密码错误', 401);
  }

  // 检查用户状态
  if (user.status !== 'ACTIVE') {
    throw new AppError('账户已被禁用，请联系管理员', 403);
  }

  // 生成令牌
  const tokenPayload = {
    userId: user.id,
    email: user.email,
    role: user.role,
  };

  const accessToken = generateAccessToken(tokenPayload);
  const refreshToken = generateRefreshToken(tokenPayload);

  // 移除密码字段
  const { password: _, ...userWithoutPassword } = user;

  return {
    user: userWithoutPassword,
    accessToken,
    refreshToken,
  };
}

// 刷新令牌
export async function refreshTokens(refreshToken: string): Promise<{ accessToken: string; refreshToken: string }> {
  const { verifyRefreshToken } = await import('../utils/jwt');
  
  try {
    const payload = verifyRefreshToken(refreshToken);
    
    // 检查用户是否存在且活跃
    const user = await prisma.user.findUnique({
      where: { id: payload.userId },
    });

    if (!user || user.status !== 'ACTIVE') {
      throw new AppError('无效的刷新令牌', 401);
    }

    // 生成新令牌
    const tokenPayload = {
      userId: user.id,
      email: user.email,
      role: user.role,
    };

    const newAccessToken = generateAccessToken(tokenPayload);
    const newRefreshToken = generateRefreshToken(tokenPayload);

    return {
      accessToken: newAccessToken,
      refreshToken: newRefreshToken,
    };
  } catch {
    throw new AppError('无效的刷新令牌', 401);
  }
}

// 获取当前用户信息
export async function getCurrentUser(userId: string): Promise<Omit<User, 'password'>> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
  });

  if (!user) {
    throw new AppError('用户不存在', 404);
  }

  const { password: _, ...userWithoutPassword } = user;
  return userWithoutPassword;
}
