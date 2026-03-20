import { Router } from 'express';
import { UserController } from '../controllers/user.controller';
import { authenticate, authorize } from '../middleware/auth.middleware';
import { UserRole } from '../types';

const router = Router();
const userController = new UserController();

router.use(authenticate);

router.get('/technicians', authorize(UserRole.ADMIN, UserRole.APPLICANT), userController.getTechnicians);

router
  .route('/')
  .post(authorize(UserRole.ADMIN), userController.createUser)
  .get(authorize(UserRole.ADMIN), userController.getUsers);

router
  .route('/:id')
  .get(authorize(UserRole.ADMIN), userController.getUserById)
  .put(authorize(UserRole.ADMIN), userController.updateUser)
  .delete(authorize(UserRole.ADMIN), userController.deleteUser);

export default router;
