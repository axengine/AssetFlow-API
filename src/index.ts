import 'reflect-metadata';
import app from './app';
import { config } from './config';
import { initializeDatabase } from './data-source';
import { logger } from './utils/logger';

const startServer = async () => {
  try {
    await initializeDatabase();

    app.listen(config.port, () => {
      logger.info(`Server is running on port ${config.port}`);
      logger.info(`API Documentation: http://localhost:${config.port}/api-docs`);
    });
  } catch (error) {
    logger.error('Failed to start server:', error);
    process.exit(1);
  }
};

startServer();
