import { Request, Response, NextFunction } from 'express';
import * as authService from '../services/auth.service';
import { ApiResponse } from '../types';

// 注册
export async function register(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const result = await authService.register(req.body);
    
    const response: ApiResponse<typeof result> = {
      success: true,
      message: '注册成功',
      data: result,
    };
    
    res.status(201).json(response);
  } catch (error) {
    next(error);
  }
}

// 登录
export async function login(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const result = await authService.login(req.body);
    
    const response: ApiResponse<typeof result> = {
      success: true,
      message: '登录成功',
      data: result,
    };
    
    res.json(response);
  } catch (error) {
    next(error);
  }
}

// 刷新令牌
export async function refreshToken(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { refreshToken } = req.body;
    const result = await authService.refreshTokens(refreshToken);
    
    const response: ApiResponse<typeof result> = {
      success: true,
      message: '令牌刷新成功',
      data: result,
    };
    
    res.json(response);
  } catch (error) {
    next(error);
  }
}

// 获取当前用户信息
export async function getMe(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const user = await authService.getCurrentUser(req.user!.id);
    
    const response: ApiResponse<typeof user> = {
      success: true,
      message: '获取用户信息成功',
      data: user,
    };
    
    res.json(response);
  } catch (error) {
    next(error);
  }
}
