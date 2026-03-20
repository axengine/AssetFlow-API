import { Router } from 'express';
import { equipmentController } from '../controllers/equipment.controller';
import { authenticate } from '../middleware/auth';
import { requireAdmin, requireTechnician } from '../middleware/rbac';
import { logEquipmentCreated, logEquipmentUpdated } from '../middleware/operationLog';

const router = Router();

/**
 * @swagger
 * /api/equipment:
 *   get:
 *     summary: 获取设备列表
 *     tags: [设备]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [NORMAL, MAINTENANCE, REPAIRING, RETIRED]
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: 获取成功
 */
router.get('/', authenticate, equipmentController.getAll);

/**
 * @swagger
 * /api/equipment/{id}:
 *   get:
 *     summary: 获取设备详情
 *     tags: [设备]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: 获取成功
 *       404:
 *         description: 设备不存在
 */
router.get('/:id', authenticate, equipmentController.getById);

/**
 * @swagger
 * /api/equipment:
 *   post:
 *     summary: 创建设备
 *     tags: [设备]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *             properties:
 *               name:
 *                 type: string
 *               model:
 *                 type: string
 *               serialNumber:
 *                 type: string
 *               location:
 *                 type: string
 *               description:
 *                 type: string
 *     responses:
 *       201:
 *         description: 创建成功
 *       409:
 *         description: 序列号已存在
 */
router.post(
  '/',
  authenticate,
  requireAdmin,
  logEquipmentCreated,
  equipmentController.create
);

/**
 * @swagger
 * /api/equipment/{id}:
 *   put:
 *     summary: 更新设备
 *     tags: [设备]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               model:
 *                 type: string
 *               serialNumber:
 *                 type: string
 *               location:
 *                 type: string
 *               description:
 *                 type: string
 *     responses:
 *       200:
 *         description: 更新成功
 *       404:
 *         description: 设备不存在
 */
router.put(
  '/:id',
  authenticate,
  requireTechnician,
  logEquipmentUpdated,
  equipmentController.update
);

/**
 * @swagger
 * /api/equipment/{id}:
 *   delete:
 *     summary: 删除设备
 *     tags: [设备]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       204:
 *         description: 删除成功
 *       404:
 *         description: 设备不存在
 */
router.delete('/:id', authenticate, requireAdmin, equipmentController.delete);

/**
 * @swagger
 * /api/equipment/{id}/status:
 *   patch:
 *     summary: 更新设备状态
 *     tags: [设备]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - status
 *             properties:
 *               status:
 *                 type: string
 *                 enum: [NORMAL, MAINTENANCE, REPAIRING, RETIRED]
 *     responses:
 *       200:
 *         description: 更新成功
 *       404:
 *         description: 设备不存在
 */
router.patch(
  '/:id/status',
  authenticate,
  requireTechnician,
  equipmentController.updateStatus
);

export default router;
