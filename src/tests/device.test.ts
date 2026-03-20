import { request, createTestUser, loginTestUser } from './utils/test-helpers';
import { UserRole } from '../types';

describe('Devices', () => {
  let adminToken: string;
  let applicantToken: string;
  const testDeviceCode = `DEVICE-${Date.now()}`;

  beforeAll(async () => {
    const adminEmail = `admin-dev-${Date.now()}@example.com`;
    await createTestUser(adminEmail, 'password123', 'Admin User', UserRole.ADMIN);
    const adminLogin = await loginTestUser(adminEmail, 'password123');
    adminToken = adminLogin.token;

    const applicantEmail = `applicant-dev-${Date.now()}@example.com`;
    await createTestUser(applicantEmail, 'password123', 'Applicant User', UserRole.APPLICANT);
    const applicantLogin = await loginTestUser(applicantEmail, 'password123');
    applicantToken = applicantLogin.token;
  });

  describe('POST /api/devices', () => {
    it('should create a new device as admin', async () => {
      const response = await request
        .post('/api/devices')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          deviceCode: testDeviceCode,
          name: 'Test Laptop',
          category: 'Electronics',
          location: 'Office A',
        });

      expect(response.status).toBe(201);
      expect(response.body.status).toBe('success');
      expect(response.body.data.device.deviceCode).toBe(testDeviceCode);
      expect(response.body.data.device.name).toBe('Test Laptop');
    });

    it('should return error for duplicate device code', async () => {
      const response = await request
        .post('/api/devices')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          deviceCode: testDeviceCode,
          name: 'Another Device',
        });

      expect(response.status).toBe(400);
    });

    it('should return error for non-admin user', async () => {
      const response = await request
        .post('/api/devices')
        .set('Authorization', `Bearer ${applicantToken}`)
        .send({
          deviceCode: `DEVICE-${Date.now()}-2`,
          name: 'Test Device',
        });

      expect(response.status).toBe(403);
    });
  });

  describe('GET /api/devices', () => {
    it('should get devices list for authenticated user', async () => {
      const response = await request
        .get('/api/devices')
        .set('Authorization', `Bearer ${applicantToken}`);

      expect(response.status).toBe(200);
      expect(response.body.status).toBe('success');
      expect(response.body.data.devices).toBeDefined();
      expect(Array.isArray(response.body.data.devices)).toBe(true);
    });

    it('should return error without token', async () => {
      const response = await request.get('/api/devices');
      expect(response.status).toBe(401);
    });

    it('should support pagination', async () => {
      const response = await request
        .get('/api/devices?page=1&limit=5')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(response.status).toBe(200);
      expect(response.body.data.pagination.page).toBe(1);
      expect(response.body.data.pagination.limit).toBe(5);
    });
  });

  describe('GET /api/devices/:id', () => {
    it('should get device by id', async () => {
      const createResponse = await request
        .post('/api/devices')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          deviceCode: `DEVICE-${Date.now()}-GET`,
          name: 'Test Device for GET',
        });

      const deviceId = createResponse.body.data.device.id;

      const response = await request
        .get(`/api/devices/${deviceId}`)
        .set('Authorization', `Bearer ${applicantToken}`);

      expect(response.status).toBe(200);
      expect(response.body.data.device.id).toBe(deviceId);
    });

    it('should return 404 for non-existent device', async () => {
      const response = await request
        .get('/api/devices/non-existent-id')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(response.status).toBe(404);
    });
  });

  describe('PUT /api/devices/:id', () => {
    it('should update device as admin', async () => {
      const createResponse = await request
        .post('/api/devices')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          deviceCode: `DEVICE-${Date.now()}-PUT`,
          name: 'Test Device for PUT',
        });

      const deviceId = createResponse.body.data.device.id;

      const response = await request
        .put(`/api/devices/${deviceId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          name: 'Updated Device Name',
          location: 'New Location',
        });

      expect(response.status).toBe(200);
      expect(response.body.data.device.name).toBe('Updated Device Name');
    });

    it('should return error for non-admin user', async () => {
      const createResponse = await request
        .post('/api/devices')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          deviceCode: `DEVICE-${Date.now()}-PUT2`,
          name: 'Test Device for PUT 2',
        });

      const deviceId = createResponse.body.data.device.id;

      const response = await request
        .put(`/api/devices/${deviceId}`)
        .set('Authorization', `Bearer ${applicantToken}`)
        .send({
          name: 'Updated Name',
        });

      expect(response.status).toBe(403);
    });
  });

  describe('DELETE /api/devices/:id', () => {
    it('should delete device as admin', async () => {
      const createResponse = await request
        .post('/api/devices')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          deviceCode: `DEVICE-${Date.now()}-DEL`,
          name: 'Test Device for DELETE',
        });

      const deviceId = createResponse.body.data.device.id;

      const response = await request
        .delete(`/api/devices/${deviceId}`)
        .set('Authorization', `Bearer ${adminToken}`);

      expect(response.status).toBe(204);
    });

    it('should return error for non-admin user', async () => {
      const createResponse = await request
        .post('/api/devices')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          deviceCode: `DEVICE-${Date.now()}-DEL2`,
          name: 'Test Device for DELETE 2',
        });

      const deviceId = createResponse.body.data.device.id;

      const response = await request
        .delete(`/api/devices/${deviceId}`)
        .set('Authorization', `Bearer ${applicantToken}`);

      expect(response.status).toBe(403);
    });
  });
});
