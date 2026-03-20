import { Router } from 'express';
import { WorkOrderController } from '../controllers/workOrderController';
import { WorkOrderService } from '../services/workOrderService';
import { WorkOrderRepository } from '../repositories/workOrderRepository';
import { DeviceRepository } from '../repositories/deviceRepository';
import { UserRepository } from '../repositories/userRepository';
import { authMiddleware } from '../middleware/auth';
import { requireAdmin, requireApplicant, requireTechnician } from '../middleware/rbac';
import { validate, workOrderSchemas } from '../middleware/validate';
import { operationLogger } from '../middleware/operationLogger';

const workOrderRepository = new WorkOrderRepository();
const deviceRepository = new DeviceRepository();
const userRepository = new UserRepository();
const workOrderService = new WorkOrderService(
  workOrderRepository,
  deviceRepository,
  userRepository
);
const workOrderController = new WorkOrderController(workOrderService);

const router = Router();

router.post(
  '/',
  authMiddleware,
  requireApplicant,
  validate(workOrderSchemas.create),
  operationLogger('create', 'work_order'),
  workOrderController.createWorkOrder
);

router.get(
  '/',
  authMiddleware,
  requireApplicant,
  validate(workOrderSchemas.query),
  workOrderController.getAllWorkOrders
);

router.get(
  '/:id',
  authMiddleware,
  requireApplicant,
  workOrderController.getWorkOrderById
);

router.patch(
  '/:id',
  authMiddleware,
  requireApplicant,
  validate(workOrderSchemas.update),
  operationLogger('update', 'work_order'),
  workOrderController.updateWorkOrder
);

router.post(
  '/:id/assign',
  authMiddleware,
  requireAdmin,
  validate(workOrderSchemas.assign),
  operationLogger('assign', 'work_order'),
  workOrderController.assignTechnician
);

router.patch(
  '/:id/status',
  authMiddleware,
  requireTechnician,
  validate(workOrderSchemas.updateStatus),
  operationLogger('update_status', 'work_order'),
  workOrderController.updateStatus
);

router.delete(
  '/:id',
  authMiddleware,
  requireApplicant,
  operationLogger('delete', 'work_order'),
  workOrderController.deleteWorkOrder
);

export default router;
