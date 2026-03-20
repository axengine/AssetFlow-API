import { Router } from 'express';
import { UserController } from '../controllers/userController';
import { UserService } from '../services/userService';
import { UserRepository } from '../repositories/userRepository';
import { authMiddleware } from '../middleware/auth';
import { requireAdmin, requireTechnician } from '../middleware/rbac';
import { validate, userSchemas } from '../middleware/validate';
import { strictRateLimiter } from '../middleware/rateLimiter';
import { operationLogger } from '../middleware/operationLogger';

const userRepository = new UserRepository();
const userService = new UserService(userRepository);
const userController = new UserController(userService);

const router = Router();

router.post(
  '/register',
  strictRateLimiter,
  validate(userSchemas.register),
  operationLogger('register', 'user'),
  userController.register
);

router.post(
  '/login',
  strictRateLimiter,
  validate(userSchemas.login),
  operationLogger('login', 'user'),
  userController.login
);

router.get(
  '/profile',
  authMiddleware,
  userController.getProfile
);

router.get(
  '/',
  authMiddleware,
  requireAdmin,
  userController.getAllUsers
);

router.get(
  '/technicians',
  authMiddleware,
  requireTechnician,
  userController.getTechnicians
);

router.get(
  '/:id',
  authMiddleware,
  validate(userSchemas.update),
  userController.getUserById
);

router.patch(
  '/:id',
  authMiddleware,
  validate(userSchemas.update),
  operationLogger('update', 'user'),
  userController.updateUser
);

router.delete(
  '/:id',
  authMiddleware,
  requireAdmin,
  operationLogger('delete', 'user'),
  userController.deleteUser
);

export default router;
