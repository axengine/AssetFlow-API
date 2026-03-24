import { Request, Response, NextFunction, Router } from 'express';
import * as userService from '../services/user.service';
import { authenticate, authorize } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { registerSchema, loginSchema, updateUserSchema, changePasswordSchema } from '../validators/user.validator';
import { UserRole, AuthenticatedRequest } from '../types';
import { getQueryParamAsNumber, getQueryParamAsEnum } from '../utils/query';

const router = Router();

const register = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const result = await userService.register(req.body);
    res.status(201).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const login = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const result = await userService.login(req.body);
    res.json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const getProfile = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = (req as AuthenticatedRequest).user!.userId;
    const user = await userService.getProfile(userId);
    res.json({
      success: true,
      data: user,
    });
  } catch (error) {
    next(error);
  }
};

const updateProfile = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = (req as AuthenticatedRequest).user!.userId;
    const user = await userService.updateProfile(userId, req.body);
    res.json({
      success: true,
      data: user,
    });
  } catch (error) {
    next(error);
  }
};

const changePassword = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = (req as AuthenticatedRequest).user!.userId;
    await userService.changePassword(
      userId,
      req.body.currentPassword,
      req.body.newPassword
    );
    res.json({
      success: true,
      message: 'Password changed successfully',
    });
  } catch (error) {
    next(error);
  }
};

const getAllUsers = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const page = getQueryParamAsNumber(req, 'page', 1);
    const limit = getQueryParamAsNumber(req, 'limit', 10);
    const role = getQueryParamAsEnum(req, 'role', Object.values(UserRole));
    const isActiveValue = req.query.isActive;
    const isActive = isActiveValue === 'true' ? true : isActiveValue === 'false' ? false : undefined;
    
    const result = await userService.getAllUsers(page, limit, role, isActive);
    res.json({
      success: true,
      data: result.users,
      pagination: {
        page,
        limit,
        total: result.total,
        totalPages: Math.ceil(result.total / limit),
      },
    });
  } catch (error) {
    next(error);
  }
};

const getUserById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const user = await userService.getUserById(req.params.id);
    res.json({
      success: true,
      data: user,
    });
  } catch (error) {
    next(error);
  }
};

const updateUserRole = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { role } = req.body;
    const user = await userService.updateUserRole(req.params.id, role);
    res.json({
      success: true,
      data: user,
    });
  } catch (error) {
    next(error);
  }
};

const deactivateUser = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    await userService.deactivateUser(req.params.id);
    res.json({
      success: true,
      message: 'User deactivated successfully',
    });
  } catch (error) {
    next(error);
  }
};

const activateUser = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    await userService.activateUser(req.params.id);
    res.json({
      success: true,
      message: 'User activated successfully',
    });
  } catch (error) {
    next(error);
  }
};

const getTechnicians = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const technicians = await userService.getTechnicians();
    res.json({
      success: true,
      data: technicians,
    });
  } catch (error) {
    next(error);
  }
};

router.post('/register', validate(registerSchema), register);
router.post('/login', validate(loginSchema), login);
router.get('/profile', authenticate, getProfile);
router.put('/profile', authenticate, validate(updateUserSchema), updateProfile);
router.put('/password', authenticate, validate(changePasswordSchema), changePassword);
router.get('/technicians', authenticate, getTechnicians);

router.get(
  '/',
  authenticate,
  authorize(UserRole.ADMIN),
  getAllUsers
);
router.get(
  '/:id',
  authenticate,
  authorize(UserRole.ADMIN),
  getUserById
);
router.put(
  '/:id/role',
  authenticate,
  authorize(UserRole.ADMIN),
  updateUserRole
);
router.put(
  '/:id/deactivate',
  authenticate,
  authorize(UserRole.ADMIN),
  deactivateUser
);
router.put(
  '/:id/activate',
  authenticate,
  authorize(UserRole.ADMIN),
  activateUser
);

export default router;
