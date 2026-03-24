import request from 'supertest';
import app from '../../src/app';
import { prisma } from '../../src/config/database';
import bcrypt from 'bcryptjs';
import { UserRole, EquipmentType, WorkOrderStatus, Priority } from '@prisma/client';

describe('WorkOrder API Integration Tests', () => {
  let requesterToken: string;
  let technicianToken: string;
  let adminToken: string;
  let equipmentId: string;
  let technicianId: string;

  beforeEach(async () => {
    // 创建测试用户
    const hashedPassword = await bcrypt.hash('password123', 10);

    const requester = await prisma.user.create({
      data: {
        email: 'requester@test.com',
        password: hashedPassword,
        name: 'Requester User',
        role: UserRole.REQUESTER,
        status: 'ACTIVE',
      },
    });

    const technician = await prisma.user.create({
      data: {
        email: 'technician@test.com',
        password: hashedPassword,
        name: 'Technician User',
        role: UserRole.TECHNICIAN,
        status: 'ACTIVE',
      },
    });
    technicianId = technician.id;

    const admin = await prisma.user.create({
      data: {
        email: 'admin@test.com',
        password: hashedPassword,
        name: 'Admin User',
        role: UserRole.ADMIN,
        status: 'ACTIVE',
      },
    });

    // 创建设备
    const equipment = await prisma.equipment.create({
      data: {
        name: 'Test Laptop',
        type: EquipmentType.COMPUTER,
        status: 'NORMAL',
      },
    });
    equipmentId = equipment.id;

    // 获取各用户令牌
    const requesterLogin = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'requester@test.com', password: 'password123' });
    requesterToken = requesterLogin.body.data.accessToken;

    const technicianLogin = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'technician@test.com', password: 'password123' });
    technicianToken = technicianLogin.body.data.accessToken;

    const adminLogin = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'admin@test.com', password: 'password123' });
    adminToken = adminLogin.body.data.accessToken;
  });

  describe('POST /api/v1/workorders', () => {
    it('should create work order as requester', async () => {
      const response = await request(app)
        .post('/api/v1/workorders')
        .set('Authorization', `Bearer ${requesterToken}`)
        .send({
          title: 'Laptop Issue',
          description: 'Screen flickering',
          priority: Priority.HIGH,
          equipmentId: equipmentId,
        });

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.data.title).toBe('Laptop Issue');
      expect(response.body.data.status).toBe(WorkOrderStatus.PENDING);
    });

    it('should return 403 for technician creating work order', async () => {
      const response = await request(app)
        .post('/api/v1/workorders')
        .set('Authorization', `Bearer ${technicianToken}`)
        .send({
          title: 'Test',
          description: 'Test',
          equipmentId: equipmentId,
        });

      expect(response.status).toBe(403);
    });
  });

  describe('POST /api/v1/workorders/:id/assign', () => {
    let workOrderId: string;

    beforeEach(async () => {
      const workOrder = await prisma.workOrder.create({
        data: {
          title: 'Test WorkOrder',
          description: 'Test',
          equipmentId: equipmentId,
          createdById: (await prisma.user.findFirst({ where: { email: 'requester@test.com' } }))!.id,
          priority: Priority.MEDIUM,
          status: WorkOrderStatus.PENDING,
        },
      });
      workOrderId = workOrder.id;
    });

    it('should assign work order as admin', async () => {
      const response = await request(app)
        .post(`/api/v1/workorders/${workOrderId}/assign`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ technicianId });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.status).toBe(WorkOrderStatus.ASSIGNED);
      expect(response.body.data.assignedTo.id).toBe(technicianId);
    });

    it('should return 403 for requester assigning work order', async () => {
      const response = await request(app)
        .post(`/api/v1/workorders/${workOrderId}/assign`)
        .set('Authorization', `Bearer ${requesterToken}`)
        .send({ technicianId });

      expect(response.status).toBe(403);
    });
  });

  describe('POST /api/v1/workorders/:id/complete', () => {
    let workOrderId: string;

    beforeEach(async () => {
      const requester = await prisma.user.findFirst({ where: { email: 'requester@test.com' } });
      const technician = await prisma.user.findFirst({ where: { email: 'technician@test.com' } });

      const workOrder = await prisma.workOrder.create({
        data: {
          title: 'Test WorkOrder',
          description: 'Test',
          equipmentId: equipmentId,
          createdById: requester!.id,
          assignedToId: technician!.id,
          priority: Priority.MEDIUM,
          status: WorkOrderStatus.IN_PROGRESS,
          startedAt: new Date(),
        },
      });
      workOrderId = workOrder.id;

      // 更新设备状态为维修中
      await prisma.equipment.update({
        where: { id: equipmentId },
        data: { status: 'REPAIRING' },
      });
    });

    it('should complete work order and update equipment status', async () => {
      const response = await request(app)
        .post(`/api/v1/workorders/${workOrderId}/complete`)
        .set('Authorization', `Bearer ${technicianToken}`)
        .send({
          solution: 'Replaced screen cable',
          cost: 150.00,
        });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.status).toBe(WorkOrderStatus.COMPLETED);
      expect(response.body.data.solution).toBe('Replaced screen cable');

      // 验证设备状态已更新
      const equipment = await prisma.equipment.findUnique({
        where: { id: equipmentId },
      });
      expect(equipment?.status).toBe('NORMAL');
    });
  });

  describe('GET /api/v1/workorders', () => {
    beforeEach(async () => {
      const requester = await prisma.user.findFirst({ where: { email: 'requester@test.com' } });

      // 创建多个工单
      await prisma.workOrder.createMany({
        data: [
          {
            title: 'WorkOrder 1',
            description: 'Test 1',
            equipmentId: equipmentId,
            createdById: requester!.id,
            priority: Priority.HIGH,
            status: WorkOrderStatus.PENDING,
          },
          {
            title: 'WorkOrder 2',
            description: 'Test 2',
            equipmentId: equipmentId,
            createdById: requester!.id,
            priority: Priority.LOW,
            status: WorkOrderStatus.COMPLETED,
          },
        ],
      });
    });

    it('should return work orders with pagination', async () => {
      const response = await request(app)
        .get('/api/v1/workorders?page=1&limit=10')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveLength(2);
      expect(response.body.meta.total).toBe(2);
    });

    it('should filter by status', async () => {
      const response = await request(app)
        .get('/api/v1/workorders?status=PENDING')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(response.status).toBe(200);
      expect(response.body.data).toHaveLength(1);
      expect(response.body.data[0].status).toBe(WorkOrderStatus.PENDING);
    });
  });
});
