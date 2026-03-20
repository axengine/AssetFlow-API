import { Router } from 'express';
import { DeviceController } from '../controllers/deviceController';
import { DeviceService } from '../services/deviceService';
import { DeviceRepository } from '../repositories/deviceRepository';
import { authMiddleware } from '../middleware/auth';
import { requireAdmin, requireApplicant } from '../middleware/rbac';
import { validate, deviceSchemas } from '../middleware/validate';
import { operationLogger } from '../middleware/operationLogger';

const deviceRepository = new DeviceRepository();
const deviceService = new DeviceService(deviceRepository);
const deviceController = new DeviceController(deviceService);

const router = Router();

router.post(
  '/',
  authMiddleware,
  requireAdmin,
  validate(deviceSchemas.create),
  operationLogger('create', 'device'),
  deviceController.createDevice
);

router.get(
  '/',
  authMiddleware,
  requireApplicant,
  validate(deviceSchemas.query),
  deviceController.getAllDevices
);

router.get(
  '/:id',
  authMiddleware,
  requireApplicant,
  deviceController.getDeviceById
);

router.patch(
  '/:id',
  authMiddleware,
  requireAdmin,
  validate(deviceSchemas.update),
  operationLogger('update', 'device'),
  deviceController.updateDevice
);

router.delete(
  '/:id',
  authMiddleware,
  requireAdmin,
  operationLogger('delete', 'device'),
  deviceController.deleteDevice
);

export default router;
