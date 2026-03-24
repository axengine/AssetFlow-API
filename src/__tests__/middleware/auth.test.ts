import { Request, Response } from 'express';
import { authenticate, authorize, optionalAuth } from '../middleware/auth';
import { UnauthorizedError, ForbiddenError } from '../utils/errors';
import { UserRole } from '../types';
import * as authUtils from '../utils/auth';

jest.mock('../utils/auth');

describe('Auth Middleware', () => {
  let mockRequest: Partial<Request>;
  let mockResponse: Partial<Response>;
  let mockNext: jest.Mock;

  beforeEach(() => {
    mockRequest = {
      headers: {},
    };
    mockResponse = {};
    mockNext = jest.fn();
    jest.clearAllMocks();
  });

  describe('authenticate', () => {
    it('should call next with UnauthorizedError when no token provided', () => {
      authenticate(mockRequest as Request, mockResponse as Response, mockNext);

      expect(mockNext).toHaveBeenCalledWith(expect.any(UnauthorizedError));
      expect(mockNext.mock.calls[0][0].message).toBe('No token provided');
    });

    it('should call next with UnauthorizedError when token is invalid', () => {
      mockRequest!.headers = { authorization: 'Bearer invalid-token' };
      (authUtils.verifyToken as jest.Mock).mockImplementation(() => {
        throw new Error('Invalid token');
      });

      authenticate(mockRequest as Request, mockResponse as Response, mockNext);

      expect(mockNext).toHaveBeenCalledWith(expect.any(UnauthorizedError));
    });

    it('should set user on request when token is valid', () => {
      const mockPayload = {
        userId: '123',
        username: 'testuser',
        role: UserRole.APPLICANT,
      };
      mockRequest!.headers = { authorization: 'Bearer valid-token' };
      (authUtils.verifyToken as jest.Mock).mockReturnValue(mockPayload);

      authenticate(mockRequest as Request, mockResponse as Response, mockNext);

      expect((mockRequest as any).user).toEqual(mockPayload);
      expect(mockNext).toHaveBeenCalledWith();
    });
  });

  describe('authorize', () => {
    it('should call next with UnauthorizedError when user not authenticated', () => {
      const middleware = authorize(UserRole.ADMIN);
      
      middleware(mockRequest as Request, mockResponse as Response, mockNext);

      expect(mockNext).toHaveBeenCalledWith(expect.any(UnauthorizedError));
    });

    it('should call next with ForbiddenError when user lacks permission', () => {
      (mockRequest as any).user = {
        userId: '123',
        username: 'testuser',
        role: UserRole.APPLICANT,
      };
      const middleware = authorize(UserRole.ADMIN);

      middleware(mockRequest as Request, mockResponse as Response, mockNext);

      expect(mockNext).toHaveBeenCalledWith(expect.any(ForbiddenError));
    });

    it('should call next when user has required role', () => {
      (mockRequest as any).user = {
        userId: '123',
        username: 'testuser',
        role: UserRole.ADMIN,
      };
      const middleware = authorize(UserRole.ADMIN);

      middleware(mockRequest as Request, mockResponse as Response, mockNext);

      expect(mockNext).toHaveBeenCalledWith();
    });

    it('should allow multiple roles', () => {
      (mockRequest as any).user = {
        userId: '123',
        username: 'testuser',
        role: UserRole.TECHNICIAN,
      };
      const middleware = authorize(UserRole.ADMIN, UserRole.TECHNICIAN);

      middleware(mockRequest as Request, mockResponse as Response, mockNext);

      expect(mockNext).toHaveBeenCalledWith();
    });
  });

  describe('optionalAuth', () => {
    it('should continue without user when no token provided', () => {
      optionalAuth(mockRequest as Request, mockResponse as Response, mockNext);

      expect(mockNext).toHaveBeenCalledWith();
      expect((mockRequest as any).user).toBeUndefined();
    });

    it('should set user when valid token provided', () => {
      const mockPayload = {
        userId: '123',
        username: 'testuser',
        role: UserRole.APPLICANT,
      };
      mockRequest!.headers = { authorization: 'Bearer valid-token' };
      (authUtils.verifyToken as jest.Mock).mockReturnValue(mockPayload);

      optionalAuth(mockRequest as Request, mockResponse as Response, mockNext);

      expect((mockRequest as any).user).toEqual(mockPayload);
      expect(mockNext).toHaveBeenCalledWith();
    });

    it('should continue without user when token is invalid', () => {
      mockRequest!.headers = { authorization: 'Bearer invalid-token' };
      (authUtils.verifyToken as jest.Mock).mockImplementation(() => {
        throw new Error('Invalid token');
      });

      optionalAuth(mockRequest as Request, mockResponse as Response, mockNext);

      expect(mockNext).toHaveBeenCalledWith();
      expect((mockRequest as any).user).toBeUndefined();
    });
  });
});
