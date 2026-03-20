import { Router } from 'express';

const router = Router();

router.get('/health', (_req, res) => {
  res.json({
    success: true,
    message: 'AssetFlow API is running',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development',
  });
});

router.get('/', (_req, res) => {
  res.json({
    success: true,
    message: 'Welcome to AssetFlow API - Enterprise Equipment Repair Work Order System',
    version: '1.0.0',
    documentation: '/api/docs',
    endpoints: {
      auth: '/api/auth',
      users: '/api/users',
      devices: '/api/devices',
      workOrders: '/api/work-orders',
    },
  });
});

export default router;
