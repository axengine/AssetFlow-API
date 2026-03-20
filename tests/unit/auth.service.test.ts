import { AuthService } from '../../src/services/auth.service';
import { prisma } from '../../src/config/database';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { UserRole } from '@prisma/client';

// Mock dependencies
jest.mock('../../src/config/database', () => ({
  prisma: {
    user: {
      findUnique: jest.fn(),
      create: jest.fn(),
    },
  },
}));

jest.mock('bcryptjs');
jest.mock('jsonwebtoken');

describe('AuthService', () => {
  let authService: AuthService;

  beforeEach(() => {
    authService = new AuthService();
    jest.clearAllMocks();
  });

  describe('register', () => {
    const registerData = {
      email: 'test@example.com',
      password: 'password123',
      name: 'Test User',
      phone: '13800138000',
    };

    it('should register a new user successfully', async () => {
      const mockUser = {
        id: '1',
        email: registerData.email,
        name: registerData.name,
        role: UserRole.REQUESTER,
        phone: registerData.phone,
      };

      (prisma.user.findUnique as jest.Mock).mockResolvedValue(null);
      (bcrypt.hash as jest.Mock).mockResolvedValue('hashedPassword');
      (prisma.user.create as jest.Mock).mockResolvedValue(mockUser);
      (jwt.sign as jest.Mock).mockReturnValue('mockToken');

      const result = await authService.register(registerData);

      expect(result.user).toEqual(mockUser);
      expect(result.token).toBe('mockToken');
      expect(prisma.user.create).toHaveBeenCalledWith({
        data: {
          email: registerData.email,
          password: 'hashedPassword',
          name: registerData.name,
          phone: registerData.phone,
          role: UserRole.REQUESTER,
        },
        select: expect.any(Object),
      });
    });

    it('should throw error if email already exists', async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue({ id: '1' });

      await expect(authService.register(registerData)).rejects.toThrow('该邮箱已被注册');
    });
  });

  describe('login', () => {
    const loginData = {
      email: 'test@example.com',
      password: 'password123',
    };

    it('should login successfully with valid credentials', async () => {
      const mockUser = {
        id: '1',
        email: loginData.email,
        password: 'hashedPassword',
        name: 'Test User',
        role: UserRole.REQUESTER,
        phone: null,
      };

      (prisma.user.findUnique as jest.Mock).mockResolvedValue(mockUser);
      (bcrypt.compare as jest.Mock).mockResolvedValue(true);
      (jwt.sign as jest.Mock).mockReturnValue('mockToken');

      const result = await authService.login(loginData);

      expect(result.user.email).toBe(loginData.email);
      expect(result.token).toBe('mockToken');
    });

    it('should throw error if user not found', async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(null);

      await expect(authService.login(loginData)).rejects.toThrow('邮箱或密码错误');
    });

    it('should throw error if password is invalid', async () => {
      const mockUser = {
        id: '1',
        email: loginData.email,
        password: 'hashedPassword',
        name: 'Test User',
        role: UserRole.REQUESTER,
        phone: null,
      };

      (prisma.user.findUnique as jest.Mock).mockResolvedValue(mockUser);
      (bcrypt.compare as jest.Mock).mockResolvedValue(false);

      await expect(authService.login(loginData)).rejects.toThrow('邮箱或密码错误');
    });
  });
});
