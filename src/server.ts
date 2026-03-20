import app from './app';
import { config } from './config';
import { connectDatabase, disconnectDatabase } from './config/database';
import logger from './utils/logger';
import { unhandledRejectionHandler, uncaughtExceptionHandler } from './middleware/errorHandler';

// Handle uncaught exceptions
process.on('uncaughtException', uncaughtExceptionHandler);

// Handle unhandled promise rejections
process.on('unhandledRejection', unhandledRejectionHandler);

// Handle SIGTERM
process.on('SIGTERM', async () => {
  logger.info('SIGTERM received. Shutting down gracefully...');
  await disconnectDatabase();
  process.exit(0);
});

// Start server
async function startServer() {
  try {
    // Connect to database
    await connectDatabase();

    // Start listening
    app.listen(config.port, () => {
      logger.info(`Server is running on port ${config.port}`);
      logger.info(`Environment: ${config.nodeEnv}`);
      logger.info(`API Documentation: http://localhost:${config.port}/api-docs`);
    });
  } catch (error) {
    logger.error('Failed to start server:', error);
    process.exit(1);
  }
}

startServer();
