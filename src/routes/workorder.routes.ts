import { Router } from 'express';
import * as workOrderController from '../controllers/workorder.controller';
import { authenticate, authorize } from '../middleware/auth';
import { validate } from '../middleware/validation';
import { operationLog } from '../middleware/operationLog';
import {
  createWorkOrderSchema,
  updateWorkOrderSchema,
  assignWorkOrderSchema,
  completeWorkOrderSchema,
  idParamSchema,
  paginationSchema,
} from '../utils/validation';
import { UserRole } from '@prisma/client';

const router = Router();

// 所有工单路由都需要认证
router.use(authenticate);

// 创建工单 - 申请人和管理员
router.post(
  '/',
  authorize(UserRole.REQUESTER, UserRole.ADMIN),
  validate({ body: createWorkOrderSchema }),
  operationLog('CREATE', 'WORK_ORDER'),
  workOrderController.createWorkOrder
);

// 获取工单列表 - 所有角色
router.get(
  '/',
  validate({ query: paginationSchema }),
  workOrderController.getWorkOrders
);

// 获取单个工单 - 所有角色
router.get(
  '/:id',
  validate({ params: idParamSchema }),
  workOrderController.getWorkOrderById
);

// 更新工单
router.patch(
  '/:id',
  validate({ params: idParamSchema, body: updateWorkOrderSchema }),
  operationLog('UPDATE', 'WORK_ORDER'),
  workOrderController.updateWorkOrder
);

// 指派工单 - 管理员和技术员
router.post(
  '/:id/assign',
  authorize(UserRole.ADMIN, UserRole.TECHNICIAN),
  validate({ params: idParamSchema, body: assignWorkOrderSchema }),
  operationLog('ASSIGN', 'WORK_ORDER'),
  workOrderController.assignWorkOrder
);

// 开始维修 - 管理员和技术员
router.post(
  '/:id/start',
  authorize(UserRole.ADMIN, UserRole.TECHNICIAN),
  validate({ params: idParamSchema }),
  operationLog('START', 'WORK_ORDER'),
  workOrderController.startWorkOrder
);

// 完成工单 - 管理员和技术员
router.post(
  '/:id/complete',
  authorize(UserRole.ADMIN, UserRole.TECHNICIAN),
  validate({ params: idParamSchema, body: completeWorkOrderSchema }),
  operationLog('COMPLETE', 'WORK_ORDER'),
  workOrderController.completeWorkOrder
);

// 取消工单
router.post(
  '/:id/cancel',
  validate({ params: idParamSchema }),
  operationLog('CANCEL', 'WORK_ORDER'),
  workOrderController.cancelWorkOrder
);

// 删除工单 - 仅管理员
router.delete(
  '/:id',
  authorize(UserRole.ADMIN),
  validate({ params: idParamSchema }),
  operationLog('DELETE', 'WORK_ORDER'),
  workOrderController.deleteWorkOrder
);

export default router;
