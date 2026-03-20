import { Router } from 'express';
import { UserController } from '../controllers/user.controller';
import { validate } from '../middleware/validate.middleware';
import {
  createUserSchema,
  updateUserSchema,
  getUserSchema,
} from '../validators/user.validators';
import { authenticate, authorize } from '../middleware/auth.middleware';
import { UserRole } from '../models/enums';

const router = Router();
const userController = new UserController();

router.use(authenticate);

router.get('/me', userController.getCurrentUser);

router.get(
  '/:id',
  authorize(UserRole.ADMIN, UserRole.TECHNICIAN),
  validate(getUserSchema),
  userController.getUserById
);

router.get(
  '/',
  authorize(UserRole.ADMIN),
  userController.getAllUsers
);

router.post(
  '/',
  authorize(UserRole.ADMIN),
  validate(createUserSchema),
  userController.createUser
);

router.put(
  '/:id',
  authorize(UserRole.ADMIN),
  validate(updateUserSchema),
  userController.updateUser
);

router.delete(
  '/:id',
  authorize(UserRole.ADMIN),
  validate(getUserSchema),
  userController.deleteUser
);

export default router;