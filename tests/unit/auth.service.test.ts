import { register, login, refreshTokens, getCurrentUser } from '../../src/services/auth.service';
import { prisma } from '../../src/config/database';
import { AppError } from '../../src/utils/error';
import bcrypt from 'bcryptjs';

describe('Auth Service', () => {
  describe('register', () => {
    it('should register a new user successfully', async () => {
      const userData = {
        email: 'test@example.com',
        password: 'password123',
        name: 'Test User',
        phone: '13800138000',
      };

      const result = await register(userData);

      expect(result.user).toBeDefined();
      expect(result.user.email).toBe(userData.email);
      expect(result.user.name).toBe(userData.name);
      expect(result.accessToken).toBeDefined();
      expect(result.refreshToken).toBeDefined();
      expect(result.user).not.toHaveProperty('password');
    });

    it('should throw error when email already exists', async () => {
      const userData = {
        email: 'duplicate@example.com',
        password: 'password123',
        name: 'Test User',
      };

      await register(userData);

      await expect(register(userData)).rejects.toThrow(AppError);
      await expect(register(userData)).rejects.toThrow('邮箱已被注册');
    });
  });

  describe('login', () => {
    it('should login successfully with valid credentials', async () => {
      const userData = {
        email: 'login@example.com',
        password: 'password123',
        name: 'Login User',
      };

      await register(userData);

      const result = await login({
        email: userData.email,
        password: userData.password,
      });

      expect(result.user).toBeDefined();
      expect(result.user.email).toBe(userData.email);
      expect(result.accessToken).toBeDefined();
      expect(result.refreshToken).toBeDefined();
    });

    it('should throw error with invalid credentials', async () => {
      await expect(
        login({ email: 'nonexistent@example.com', password: 'wrongpassword' })
      ).rejects.toThrow(AppError);
    });

    it('should throw error when user is inactive', async () => {
      const userData = {
        email: 'inactive@example.com',
        password: 'password123',
        name: 'Inactive User',
      };

      const { user } = await register(userData);
      await prisma.user.update({
        where: { id: user.id },
        data: { status: 'INACTIVE' },
      });

      await expect(
        login({ email: userData.email, password: userData.password })
      ).rejects.toThrow('账户已被禁用');
    });
  });

  describe('getCurrentUser', () => {
    it('should return current user info', async () => {
      const userData = {
        email: 'current@example.com',
        password: 'password123',
        name: 'Current User',
      };

      const { user } = await register(userData);
      const currentUser = await getCurrentUser(user.id);

      expect(currentUser).toBeDefined();
      expect(currentUser.id).toBe(user.id);
      expect(currentUser).not.toHaveProperty('password');
    });

    it('should throw error when user not found', async () => {
      await expect(
        getCurrentUser('non-existent-id')
      ).rejects.toThrow('用户不存在');
    });
  });
});
