import { Router } from 'express';
import authRoutes from './auth.routes';
import equipmentRoutes from './equipment.routes';
import workOrderRoutes from './workorder.routes';

const router = Router();

// 认证路由
router.use('/auth', authRoutes);

// 设备路由
router.use('/equipment', equipmentRoutes);

// 工单路由
router.use('/workorders', workOrderRoutes);

export default router;
