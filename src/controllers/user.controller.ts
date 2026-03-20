import { Response, NextFunction } from 'express';
import { UserService } from '../services/user.service';
import { AuthRequest } from '../middleware/auth.middleware';

export class UserController {
  private userService: UserService;

  constructor() {
    this.userService = new UserService();
  }

  createUser = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
  ) => {
    try {
      const user = await this.userService.createUser(req.body);
      const { password, ...userWithoutPassword } = user;
      res.status(201).json({
        success: true,
        message: 'User created successfully',
        data: { user: userWithoutPassword },
      });
    } catch (error) {
      next(error);
    }
  };

  getAllUsers = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
  ) => {
    try {
      const page = Number(req.query.page) || 1;
      const limit = Number(req.query.limit) || 10;
      const result = await this.userService.findAll(page, limit);
      res.status(200).json({
        success: true,
        message: 'Users retrieved successfully',
        data: {
          users: result.users,
          pagination: {
            page,
            limit,
            total: result.total,
            pages: Math.ceil(result.total / limit),
          },
        },
      });
    } catch (error) {
      next(error);
    }
  };

  getUserById = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
  ) => {
    try {
      const user = await this.userService.findById(req.params.id as string);
      res.status(200).json({
        success: true,
        message: 'User retrieved successfully',
        data: { user },
      });
    } catch (error) {
      next(error);
    }
  };

  getCurrentUser = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      if (!req.user) {
        res.status(401).json({
          success: false,
          message: 'Not authenticated',
        });
        return;
      }
      const user = await this.userService.findById(req.user.id);
      res.status(200).json({
        success: true,
        message: 'Current user retrieved successfully',
        data: { user },
      });
    } catch (error) {
      next(error);
    }
  };

  updateUser = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
  ) => {
    try {
      const user = await this.userService.updateUser(req.params.id as string, req.body);
      const { password, ...userWithoutPassword } = user;
      res.status(200).json({
        success: true,
        message: 'User updated successfully',
        data: { user: userWithoutPassword },
      });
    } catch (error) {
      next(error);
    }
  };

  deleteUser = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
  ) => {
    try {
      await this.userService.deleteUser(req.params.id as string);
      res.status(200).json({
        success: true,
        message: 'User deleted successfully',
      });
    } catch (error) {
      next(error);
    }
  };
}