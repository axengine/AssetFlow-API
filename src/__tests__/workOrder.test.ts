import request from 'supertest';
import app from '../src/server';
import { query } from '../src/database/connection';
import bcrypt from 'bcryptjs';

describe('Work Order Endpoints', () => {
  let applicantToken: string;
  let technicianToken: string;
  let adminToken: string;
  let testDeviceId: string;
  let testWorkOrderId: string;

  beforeAll(async () => {
    const hashedPassword = await bcrypt.hash('password123', 10);

    const applicantResult = await query(
      `INSERT INTO users (username, email, password, role) 
       VALUES ($1, $2, $3, $4) 
       ON CONFLICT (username) DO UPDATE SET password = EXCLUDED.password
       RETURNING id`,
      ['test_applicant', 'applicant@test.com', hashedPassword, 'applicant']
    );

    const technicianResult = await query(
      `INSERT INTO users (username, email, password, role) 
       VALUES ($1, $2, $3, $4) 
       ON CONFLICT (username) DO UPDATE SET password = EXCLUDED.password
       RETURNING id`,
      ['test_technician', 'technician@test.com', hashedPassword, 'technician']
    );

    const adminResult = await query(
      `INSERT INTO users (username, email, password, role) 
       VALUES ($1, $2, $3, $4) 
       ON CONFLICT (username) DO UPDATE SET password = EXCLUDED.password
       RETURNING id`,
      ['test_admin', 'admin@test.com', hashedPassword, 'admin']
    );

    const deviceResult = await query(
      `INSERT INTO devices (name, serial_number, location, status) 
       VALUES ($1, $2, $3, $4) 
       ON CONFLICT (serial_number) DO UPDATE SET status = EXCLUDED.status
       RETURNING id`,
      ['Test Device', 'TEST-001', 'Test Location', 'normal']
    );
    testDeviceId = deviceResult.rows[0].id;

    const applicantLogin = await request(app)
      .post('/api/auth/login')
      .send({ username: 'test_applicant', password: 'password123' });
    applicantToken = applicantLogin.body.data.token;

    const technicianLogin = await request(app)
      .post('/api/auth/login')
      .send({ username: 'test_technician', password: 'password123' });
    technicianToken = technicianLogin.body.data.token;

    const adminLogin = await request(app)
      .post('/api/auth/login')
      .send({ username: 'test_admin', password: 'password123' });
    adminToken = adminLogin.body.data.token;
  });

  afterAll(async () => {
    await query('DELETE FROM work_orders WHERE title LIKE $1', ['Test Work Order%']);
    await query('DELETE FROM devices WHERE serial_number = $1', ['TEST-001']);
    await query('DELETE FROM users WHERE username IN ($1, $2, $3)', [
      'test_applicant',
      'test_technician',
      'test_admin',
    ]);
  });

  describe('POST /api/work-orders', () => {
    it('should create a work order', async () => {
      const response = await request(app)
        .post('/api/work-orders')
        .set('Authorization', `Bearer ${applicantToken}`)
        .send({
          title: 'Test Work Order 1',
          description: 'Test description',
          device_id: testDeviceId,
          priority: 'high',
        });

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.data.title).toBe('Test Work Order 1');
      expect(response.body.data.status).toBe('pending');

      testWorkOrderId = response.body.data.id;
    });

    it('should fail without authentication', async () => {
      const response = await request(app)
        .post('/api/work-orders')
        .send({
          title: 'Test Work Order',
          description: 'Test description',
          device_id: testDeviceId,
        });

      expect(response.status).toBe(401);
    });

    it('should fail with invalid device_id', async () => {
      const response = await request(app)
        .post('/api/work-orders')
        .set('Authorization', `Bearer ${applicantToken}`)
        .send({
          title: 'Test Work Order',
          description: 'Test description',
          device_id: '00000000-0000-0000-0000-000000000000',
        });

      expect(response.status).toBe(400);
    });
  });

  describe('GET /api/work-orders', () => {
    it('should get all work orders', async () => {
      const response = await request(app)
        .get('/api/work-orders')
        .set('Authorization', `Bearer ${applicantToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.items).toBeDefined();
    });

    it('should filter by status', async () => {
      const response = await request(app)
        .get('/api/work-orders?status=pending')
        .set('Authorization', `Bearer ${applicantToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });
  });

  describe('POST /api/work-orders/:id/assign', () => {
    it('should assign technician (admin only)', async () => {
      const technicianResult = await query(
        'SELECT id FROM users WHERE username = $1',
        ['test_technician']
      );
      const technicianId = technicianResult.rows[0].id;

      const response = await request(app)
        .post(`/api/work-orders/${testWorkOrderId}/assign`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ technician_id: technicianId });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.status).toBe('assigned');
    });

    it('should fail for non-admin', async () => {
      const response = await request(app)
        .post(`/api/work-orders/${testWorkOrderId}/assign`)
        .set('Authorization', `Bearer ${applicantToken}`)
        .send({ technician_id: 'some-id' });

      expect(response.status).toBe(403);
    });
  });

  describe('PATCH /api/work-orders/:id/status', () => {
    it('should update status to in_progress', async () => {
      const response = await request(app)
        .patch(`/api/work-orders/${testWorkOrderId}/status`)
        .set('Authorization', `Bearer ${technicianToken}`)
        .send({ status: 'in_progress' });

      expect(response.status).toBe(200);
      expect(response.body.data.status).toBe('in_progress');
    });

    it('should complete work order and update device status', async () => {
      const response = await request(app)
        .patch(`/api/work-orders/${testWorkOrderId}/status`)
        .set('Authorization', `Bearer ${technicianToken}`)
        .send({ status: 'completed', notes: 'Work completed successfully' });

      expect(response.status).toBe(200);
      expect(response.body.data.status).toBe('completed');
      expect(response.body.data.completed_at).toBeDefined();

      const deviceResult = await query(
        'SELECT status FROM devices WHERE id = $1',
        [testDeviceId]
      );
      expect(deviceResult.rows[0].status).toBe('repaired');
    });
  });
});
