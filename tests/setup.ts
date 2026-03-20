import { prisma } from '../src/config/database';

// 全局测试设置
beforeAll(async () => {
  // 确保测试环境
  process.env.NODE_ENV = 'test';
  process.env.JWT_SECRET = 'test-secret-key';
  process.env.DATABASE_URL = process.env.DATABASE_URL || 'postgresql://user:password@localhost:5432/assetflow_test?schema=public';
});

// 每个测试后清理数据
afterEach(async () => {
  // 清理测试数据
  const tables = ['OperationLog', 'WorkOrder', 'Equipment', 'User'];
  
  for (const table of tables) {
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      await (prisma as Record<string, unknown>)[table]?.deleteMany?.();
    } catch {
      // 忽略清理错误
    }
  }
});

// 所有测试完成后断开连接
afterAll(async () => {
  await prisma.$disconnect();
});
