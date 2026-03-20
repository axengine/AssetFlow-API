import { request } from './utils/test-helpers';
import { UserRole } from '../types';

describe('Authentication', () => {
  const testEmail = `test-${Date.now()}@example.com`;
  const testPassword = 'password123';
  const testName = 'Test User';

  describe('POST /api/auth/register', () => {
    it('should register a new user successfully', async () => {
      const response = await request.post('/api/auth/register').send({
        email: testEmail,
        password: testPassword,
        name: testName,
      });

      expect(response.status).toBe(201);
      expect(response.body.status).toBe('success');
      expect(response.body.data.user).toBeDefined();
      expect(response.body.data.user.email).toBe(testEmail);
      expect(response.body.data.token).toBeDefined();
    });

    it('should return error for duplicate email', async () => {
      const response = await request.post('/api/auth/register').send({
        email: testEmail,
        password: testPassword,
        name: testName,
      });

      expect(response.status).toBe(400);
    });

    it('should return error for invalid email', async () => {
      const response = await request.post('/api/auth/register').send({
        email: 'invalid-email',
        password: testPassword,
        name: testName,
      });

      expect(response.status).toBe(400);
    });

    it('should return error for short password', async () => {
      const response = await request.post('/api/auth/register').send({
        email: `test2-${Date.now()}@example.com`,
        password: '123',
        name: testName,
      });

      expect(response.status).toBe(400);
    });

    it('should register a user with admin role', async () => {
      const response = await request.post('/api/auth/register').send({
        email: `admin-${Date.now()}@example.com`,
        password: testPassword,
        name: 'Admin User',
        role: UserRole.ADMIN,
      });

      expect(response.status).toBe(201);
      expect(response.body.data.user.role).toBe(UserRole.ADMIN);
    });
  });

  describe('POST /api/auth/login', () => {
    it('should login successfully with valid credentials', async () => {
      const response = await request.post('/api/auth/login').send({
        email: testEmail,
        password: testPassword,
      });

      expect(response.status).toBe(200);
      expect(response.body.status).toBe('success');
      expect(response.body.data.token).toBeDefined();
      expect(response.body.data.user.email).toBe(testEmail);
    });

    it('should return error for invalid password', async () => {
      const response = await request.post('/api/auth/login').send({
        email: testEmail,
        password: 'wrongpassword',
      });

      expect(response.status).toBe(401);
    });

    it('should return error for non-existent user', async () => {
      const response = await request.post('/api/auth/login').send({
        email: 'nonexistent@example.com',
        password: testPassword,
      });

      expect(response.status).toBe(401);
    });
  });

  describe('GET /api/auth/me', () => {
    it('should return user data with valid token', async () => {
      const loginResponse = await request.post('/api/auth/login').send({
        email: testEmail,
        password: testPassword,
      });

      const token = loginResponse.body.data.token;

      const response = await request
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${token}`);

      expect(response.status).toBe(200);
      expect(response.body.status).toBe('success');
      expect(response.body.data.user.email).toBe(testEmail);
    });

    it('should return error without token', async () => {
      const response = await request.get('/api/auth/me');

      expect(response.status).toBe(401);
    });

    it('should return error with invalid token', async () => {
      const response = await request
        .get('/api/auth/me')
        .set('Authorization', 'Bearer invalid-token');

      expect(response.status).toBe(401);
    });
  });
});
