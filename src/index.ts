import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import config from './config';
import { errorHandler, notFoundHandler } from './middleware/errorHandler';
import { rateLimiter, authRateLimiter } from './middleware/rateLimiter';
import { operationLogger } from './middleware/operationLogger';
import userRoutes from './controllers/user.controller';
import equipmentRoutes from './controllers/equipment.controller';
import workOrderRoutes from './controllers/workOrder.controller';
import { runMigrations } from './database/migrations';
import logger from './utils/logger';

const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

app.use(rateLimiter);

app.get('/api/health', (_req, res) => {
  res.json({
    success: true,
    data: {
      status: 'healthy',
      timestamp: new Date().toISOString(),
      environment: config.nodeEnv,
    },
  });
});

app.use('/api/auth', authRateLimiter, userRoutes);
app.use('/api/users', userRoutes);
app.use('/api/equipment', equipmentRoutes);
app.use('/api/work-orders', workOrderRoutes);

app.use(operationLogger);

app.use(notFoundHandler);
app.use(errorHandler);

const startServer = async () => {
  try {
    await runMigrations();
    logger.info('Database migrations completed');

    app.listen(config.port, () => {
      logger.info(`Server is running on port ${config.port}`);
      logger.info(`Environment: ${config.nodeEnv}`);
    });
  } catch (error) {
    logger.error({ error, message: 'Failed to start server' });
    process.exit(1);
  }
};

startServer();

export default app;
