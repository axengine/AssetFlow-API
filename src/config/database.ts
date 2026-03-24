import { PrismaClient } from '@prisma/client';
import { logger } from './logger';

// Prisma 客户端实例
export const prisma = new PrismaClient({
  log: [
    { emit: 'event', level: 'query' },
    { emit: 'event', level: 'error' },
    { emit: 'event', level: 'info' },
    { emit: 'event', level: 'warn' },
  ],
});

// 查询日志
prisma.$on('query', (e: { query: string; params: string; duration: number }) => {
  logger.debug('Prisma Query', {
    query: e.query,
    params: e.params,
    duration: `${e.duration}ms`,
  });
});

// 错误日志
prisma.$on('error', (e: { message: string }) => {
  logger.error('Prisma Error', { message: e.message });
});

// 连接数据库
export async function connectDatabase(): Promise<void> {
  try {
    await prisma.$connect();
    logger.info('数据库连接成功');
  } catch (error) {
    logger.error('数据库连接失败', { error });
    process.exit(1);
  }
}

// 断开数据库连接
export async function disconnectDatabase(): Promise<void> {
  await prisma.$disconnect();
  logger.info('数据库连接已断开');
}
