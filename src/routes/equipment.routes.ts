import { Router } from 'express';
import { EquipmentController } from '../controllers/equipment.controller';
import { validate } from '../middleware/validate.middleware';
import {
  createEquipmentSchema,
  updateEquipmentSchema,
  getEquipmentSchema,
} from '../validators/equipment.validators';
import { authenticate, authorize } from '../middleware/auth.middleware';
import { UserRole } from '../models/enums';

const router = Router();
const equipmentController = new EquipmentController();

router.use(authenticate);

router.get(
  '/:id',
  validate(getEquipmentSchema),
  equipmentController.getEquipmentById
);

router.get(
  '/',
  equipmentController.getAllEquipment
);

router.post(
  '/',
  authorize(UserRole.ADMIN),
  validate(createEquipmentSchema),
  equipmentController.createEquipment
);

router.put(
  '/:id',
  authorize(UserRole.ADMIN),
  validate(updateEquipmentSchema),
  equipmentController.updateEquipment
);

router.delete(
  '/:id',
  authorize(UserRole.ADMIN),
  validate(getEquipmentSchema),
  equipmentController.deleteEquipment
);

export default router;