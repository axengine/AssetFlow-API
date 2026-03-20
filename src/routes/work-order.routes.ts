import { Router } from 'express';
import { WorkOrderController } from '../controllers/work-order.controller';
import { authenticate, authorize } from '../middleware/auth.middleware';
import { UserRole } from '../types';

const router = Router();
const workOrderController = new WorkOrderController();

router.use(authenticate);

router.get('/stats', authorize(UserRole.ADMIN), workOrderController.getWorkOrderStats);

router
  .route('/')
  .post(authorize(UserRole.APPLICANT, UserRole.ADMIN), workOrderController.createWorkOrder)
  .get(workOrderController.getWorkOrders);

router
  .route('/:id')
  .get(workOrderController.getWorkOrderById)
  .put(authorize(UserRole.ADMIN), workOrderController.updateWorkOrder)
  .delete(authorize(UserRole.ADMIN), workOrderController.deleteWorkOrder);

router.patch('/:id/assign', authorize(UserRole.ADMIN), workOrderController.assignWorkOrder);
router.patch('/:id/complete', authorize(UserRole.TECHNICIAN, UserRole.ADMIN), workOrderController.completeWorkOrder);

export default router;
