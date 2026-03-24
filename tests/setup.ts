import { prisma } from '../src/config/database';

// 全局测试设置
beforeAll(async () => {
  // 确保测试数据库连接
  await prisma.$connect();
});

afterAll(async () => {
  // 断开数据库连接
  await prisma.$disconnect();
});

// 每个测试后清理数据
afterEach(async () => {
  // 清理测试数据（保持顺序避免外键约束）
  await prisma.operationLog.deleteMany();
  await prisma.workOrder.deleteMany();
  await prisma.equipment.deleteMany();
  await prisma.user.deleteMany();
});
