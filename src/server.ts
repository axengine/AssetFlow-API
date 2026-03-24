import app from './app';
import { env } from './config/env';
import { logger } from './config/logger';
import { connectDatabase, disconnectDatabase } from './config/database';

// 启动服务器
async function startServer(): Promise<void> {
  try {
    // 连接数据库
    await connectDatabase();

    // 启动 HTTP 服务器
    const server = app.listen(env.PORT, () => {
      logger.info(`服务器启动成功`, {
        port: env.PORT,
        environment: env.NODE_ENV,
        apiPrefix: env.API_PREFIX,
      });
      console.log(`🚀 服务器运行在 http://localhost:${env.PORT}`);
      console.log(`📚 API 文档地址: http://localhost:${env.PORT}${env.API_PREFIX}`);
      console.log(`💊 健康检查: http://localhost:${env.PORT}/health`);
    });

    // 优雅关闭
    const gracefulShutdown = async (signal: string): Promise<void> => {
      logger.info(`收到 ${signal} 信号，开始优雅关闭...`);
      
      server.close(async () => {
        logger.info('HTTP 服务器已关闭');
        await disconnectDatabase();
        process.exit(0);
      });

      // 强制关闭超时
      setTimeout(() => {
        logger.error('强制关闭服务器');
        process.exit(1);
      }, 30000);
    };

    process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
    process.on('SIGINT', () => gracefulShutdown('SIGINT'));

    // 未捕获的异常
    process.on('uncaughtException', (error) => {
      logger.error('未捕获的异常', { error: error.message, stack: error.stack });
      process.exit(1);
    });

    // 未处理的 Promise 拒绝
    process.on('unhandledRejection', (reason) => {
      logger.error('未处理的 Promise 拒绝', { reason });
      process.exit(1);
    });

  } catch (error) {
    logger.error('服务器启动失败', { error });
    process.exit(1);
  }
}

// 启动服务
startServer();
