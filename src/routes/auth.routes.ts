import { Router } from 'express';
import * as authController from '../controllers/auth.controller';
import { authenticate } from '../middleware/auth';
import { validate } from '../middleware/validation';
import { registerSchema, loginSchema } from '../utils/validation';
import { authLimiter } from '../middleware/rateLimiter';

const router = Router();

// 注册
router.post(
  '/register',
  authLimiter,
  validate({ body: registerSchema }),
  authController.register
);

// 登录
router.post(
  '/login',
  authLimiter,
  validate({ body: loginSchema }),
  authController.login
);

// 刷新令牌
router.post(
  '/refresh',
  authController.refreshToken
);

// 获取当前用户信息
router.get(
  '/me',
  authenticate,
  authController.getMe
);

export default router;
