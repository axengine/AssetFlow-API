import { Router } from 'express';
import * as equipmentController from '../controllers/equipment.controller';
import { authenticate, authorize } from '../middleware/auth';
import { validate } from '../middleware/validation';
import { operationLog } from '../middleware/operationLog';
import { createEquipmentSchema, updateEquipmentSchema, idParamSchema, paginationSchema } from '../utils/validation';
import { UserRole } from '@prisma/client';

const router = Router();

// 所有设备路由都需要认证
router.use(authenticate);

// 创建设备 - 仅管理员和技术员
router.post(
  '/',
  authorize(UserRole.ADMIN, UserRole.TECHNICIAN),
  validate({ body: createEquipmentSchema }),
  operationLog('CREATE', 'EQUIPMENT'),
  equipmentController.createEquipment
);

// 获取设备列表 - 所有角色
router.get(
  '/',
  validate({ query: paginationSchema }),
  equipmentController.getEquipments
);

// 获取单个设备 - 所有角色
router.get(
  '/:id',
  validate({ params: idParamSchema }),
  equipmentController.getEquipmentById
);

// 更新设备 - 仅管理员和技术员
router.patch(
  '/:id',
  authorize(UserRole.ADMIN, UserRole.TECHNICIAN),
  validate({ params: idParamSchema, body: updateEquipmentSchema }),
  operationLog('UPDATE', 'EQUIPMENT'),
  equipmentController.updateEquipment
);

// 删除设备 - 仅管理员
router.delete(
  '/:id',
  authorize(UserRole.ADMIN),
  validate({ params: idParamSchema }),
  operationLog('DELETE', 'EQUIPMENT'),
  equipmentController.deleteEquipment
);

export default router;
