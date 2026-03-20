import { Request, Response, NextFunction } from 'express';
import { UserService } from '../services/user.service';
import {
  createUserSchema,
  updateUserSchema,
  paginationSchema,
  validate,
} from '../utils/validation.utils';
import { AppError } from '../middleware/error.middleware';
import { UserRole } from '../types';

export class UserController {
  private userService: UserService;

  constructor() {
    this.userService = new UserService();
  }

  createUser = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const validation = validate(createUserSchema)(req.body);
      if (!validation.valid) {
        return next(new AppError(validation.errors?.join(', ') || 'Validation failed', 400));
      }

      const user = await this.userService.createUser(validation.data!);
      const { password, ...userWithoutPassword } = user;
      res.status(201).json({
        status: 'success',
        data: { user: userWithoutPassword },
      });
    } catch (error) {
      next(error);
    }
  };

  getUsers = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const paginationValidation = validate(paginationSchema)(req.query);
      if (!paginationValidation.valid) {
        return next(new AppError(paginationValidation.errors?.join(', ') || 'Validation failed', 400));
      }

      const { page, limit } = paginationValidation.data!;
      const filters = {
        role: req.query.role as UserRole | undefined,
        isActive: req.query.isActive !== undefined ? req.query.isActive === 'true' : undefined,
      };

      const { users, total } = await this.userService.getUsers(page, limit, filters);
      const usersWithoutPassword = users.map(({ password, ...rest }) => rest);

      res.status(200).json({
        status: 'success',
        data: {
          users: usersWithoutPassword,
          pagination: {
            page,
            limit,
            total,
            totalPages: Math.ceil(total / limit),
          },
        },
      });
    } catch (error) {
      next(error);
    }
  };

  getUserById = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;
      const userId = Array.isArray(id) ? id[0] : id;
      const user = await this.userService.getUserById(userId);
      const { password, ...userWithoutPassword } = user;

      res.status(200).json({
        status: 'success',
        data: { user: userWithoutPassword },
      });
    } catch (error) {
      next(error);
    }
  };

  updateUser = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;
      const userId = Array.isArray(id) ? id[0] : id;
      const validation = validate(updateUserSchema)(req.body);
      if (!validation.valid) {
        return next(new AppError(validation.errors?.join(', ') || 'Validation failed', 400));
      }

      const user = await this.userService.updateUser(userId, validation.data!);
      const { password, ...userWithoutPassword } = user;

      res.status(200).json({
        status: 'success',
        data: { user: userWithoutPassword },
      });
    } catch (error) {
      next(error);
    }
  };

  deleteUser = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;
      const userId = Array.isArray(id) ? id[0] : id;
      await this.userService.deleteUser(userId);

      res.status(204).json({
        status: 'success',
        data: null,
      });
    } catch (error) {
      next(error);
    }
  };

  getTechnicians = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const technicians = await this.userService.getTechnicians();
      const techniciansWithoutPassword = technicians.map(({ password, ...rest }) => rest);

      res.status(200).json({
        status: 'success',
        data: { technicians: techniciansWithoutPassword },
      });
    } catch (error) {
      next(error);
    }
  };
}
