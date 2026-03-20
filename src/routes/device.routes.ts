import { Router } from 'express';
import { DeviceController } from '../controllers/device.controller';
import { authenticate, authorize } from '../middleware/auth.middleware';
import { UserRole } from '../types';

const router = Router();
const deviceController = new DeviceController();

router.use(authenticate);

router.get('/stats', authorize(UserRole.ADMIN), deviceController.getDeviceStats);

router
  .route('/')
  .post(authorize(UserRole.ADMIN), deviceController.createDevice)
  .get(deviceController.getDevices);

router
  .route('/:id')
  .get(deviceController.getDeviceById)
  .put(authorize(UserRole.ADMIN), deviceController.updateDevice)
  .delete(authorize(UserRole.ADMIN), deviceController.deleteDevice);

export default router;
