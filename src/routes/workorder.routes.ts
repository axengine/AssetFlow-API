import { Router } from 'express';
import { WorkOrderController } from '../controllers/workorder.controller';
import { validate } from '../middleware/validate.middleware';
import {
  createWorkOrderSchema,
  updateWorkOrderSchema,
  getWorkOrderSchema,
  assignWorkOrderSchema,
  completeWorkOrderSchema,
} from '../validators/workorder.validators';
import { authenticate, authorize } from '../middleware/auth.middleware';
import { UserRole } from '../models/enums';

const router = Router();
const workOrderController = new WorkOrderController();

router.use(authenticate);

router.get(
  '/:id',
  validate(getWorkOrderSchema),
  workOrderController.getWorkOrderById
);

router.get(
  '/',
  workOrderController.getAllWorkOrders
);

router.post(
  '/',
  authorize(UserRole.ADMIN, UserRole.APPLICANT),
  validate(createWorkOrderSchema),
  workOrderController.createWorkOrder
);

router.put(
  '/:id',
  authorize(UserRole.ADMIN),
  validate(updateWorkOrderSchema),
  workOrderController.updateWorkOrder
);

router.patch(
  '/:id/assign',
  authorize(UserRole.ADMIN),
  validate(assignWorkOrderSchema),
  workOrderController.assignWorkOrder
);

router.patch(
  '/:id/complete',
  authorize(UserRole.ADMIN, UserRole.TECHNICIAN),
  validate(completeWorkOrderSchema),
  workOrderController.completeWorkOrder
);

router.delete(
  '/:id',
  authorize(UserRole.ADMIN),
  validate(getWorkOrderSchema),
  workOrderController.deleteWorkOrder
);

export default router;