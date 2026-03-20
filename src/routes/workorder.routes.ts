import { Router } from 'express';
import { workOrderController } from '../controllers/workorder.controller';
import { authenticate } from '../middleware/auth';
import { requireAdmin, requireTechnician } from '../middleware/rbac';
import {
  logWorkOrderCreated,
  logWorkOrderUpdated,
  logWorkOrderStatusChanged,
} from '../middleware/operationLog';

const router = Router();

/**
 * @swagger
 * /api/work-orders:
 *   get:
 *     summary: 获取工单列表
 *     tags: [工单]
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
 *           enum: [PENDING, ASSIGNED, IN_PROGRESS, COMPLETED, CANCELLED]
 *       - in: query
 *         name: equipmentId
 *         schema:
 *           type: string
 *       - in: query
 *         name: creatorId
 *         schema:
 *           type: string
 *       - in: query
 *         name: assigneeId
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: 获取成功
 */
router.get('/', authenticate, workOrderController.getAll);

/**
 * @swagger
 * /api/work-orders/{id}:
 *   get:
 *     summary: 获取工单详情
 *     tags: [工单]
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
 *         description: 工单不存在
 */
router.get('/:id', authenticate, workOrderController.getById);

/**
 * @swagger
 * /api/work-orders:
 *   post:
 *     summary: 创建工单
 *     tags: [工单]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - title
 *               - description
 *               - equipmentId
 *             properties:
 *               title:
 *                 type: string
 *               description:
 *                 type: string
 *               priority:
 *                 type: integer
 *                 minimum: 1
 *                 maximum: 5
 *                 default: 1
 *               equipmentId:
 *                 type: string
 *     responses:
 *       201:
 *         description: 创建成功
 *       404:
 *         description: 设备不存在
 */
router.post(
  '/',
  authenticate,
  logWorkOrderCreated,
  workOrderController.create
);

/**
 * @swagger
 * /api/work-orders/{id}:
 *   put:
 *     summary: 更新工单
 *     tags: [工单]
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
 *               title:
 *                 type: string
 *               description:
 *                 type: string
 *               priority:
 *                 type: integer
 *                 minimum: 1
 *                 maximum: 5
 *     responses:
 *       200:
 *         description: 更新成功
 *       403:
 *         description: 无权限
 *       404:
 *         description: 工单不存在
 */
router.put(
  '/:id',
  authenticate,
  logWorkOrderUpdated,
  workOrderController.update
);

/**
 * @swagger
 * /api/work-orders/{id}/assign:
 *   post:
 *     summary: 指派工单
 *     tags: [工单]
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
 *               - assigneeId
 *             properties:
 *               assigneeId:
 *                 type: string
 *     responses:
 *       200:
 *         description: 指派成功
 *       403:
 *         description: 只有管理员可以指派工单
 *       404:
 *         description: 工单或用户不存在
 */
router.post(
  '/:id/assign',
  authenticate,
  requireAdmin,
  workOrderController.assign
);

/**
 * @swagger
 * /api/work-orders/{id}/status:
 *   patch:
 *     summary: 更新工单状态
 *     tags: [工单]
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
 *                 enum: [PENDING, ASSIGNED, IN_PROGRESS, COMPLETED, CANCELLED]
 *     responses:
 *       200:
 *         description: 更新成功
 *       400:
 *         description: 无效的状态流转
 *       403:
 *         description: 无权限
 *       404:
 *         description: 工单不存在
 */
router.patch(
  '/:id/status',
  authenticate,
  logWorkOrderStatusChanged,
  workOrderController.updateStatus
);

/**
 * @swagger
 * /api/work-orders/{id}:
 *   delete:
 *     summary: 删除工单
 *     tags: [工单]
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
 *       403:
 *         description: 无权限
 *       404:
 *         description: 工单不存在
 */
router.delete('/:id', authenticate, workOrderController.delete);

export default router;
