import { PrismaClient, UserRole, EquipmentStatus } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  // 清理现有数据
  await prisma.operationLog.deleteMany();
  await prisma.workOrder.deleteMany();
  await prisma.equipment.deleteMany();
  await prisma.user.deleteMany();

  // 创建管理员
  const adminPassword = await bcrypt.hash('admin123', 10);
  const admin = await prisma.user.create({
    data: {
      email: 'admin@assetflow.com',
      password: adminPassword,
      name: '系统管理员',
      role: UserRole.ADMIN,
      phone: '13800000001',
    },
  });

  // 创建技术员
  const techPassword = await bcrypt.hash('tech123', 10);
  const technician = await prisma.user.create({
    data: {
      email: 'tech@assetflow.com',
      password: techPassword,
      name: '维修技术员',
      role: UserRole.TECHNICIAN,
      phone: '13800000002',
    },
  });

  // 创建申请人
  const requesterPassword = await bcrypt.hash('requester123', 10);
  const requester = await prisma.user.create({
    data: {
      email: 'requester@assetflow.com',
      password: requesterPassword,
      name: '设备申请人',
      role: UserRole.REQUESTER,
      phone: '13800000003',
    },
  });

  // 创建设备
  const equipment1 = await prisma.equipment.create({
    data: {
      name: '中央空调主机 A',
      model: 'Carrier 30XW',
      serialNumber: 'AC-2024-001',
      location: 'A栋机房',
      status: EquipmentStatus.NORMAL,
      description: '主楼中央空调系统主机',
    },
  });

  const equipment2 = await prisma.equipment.create({
    data: {
      name: '服务器机柜 B',
      model: 'Dell PowerEdge',
      serialNumber: 'SV-2024-002',
      location: 'B栋数据中心',
      status: EquipmentStatus.NORMAL,
      description: '核心服务器机柜',
    },
  });

  const equipment3 = await prisma.equipment.create({
    data: {
      name: '电梯 C',
      model: 'Otis Gen2',
      serialNumber: 'EL-2024-003',
      location: 'C栋大堂',
      status: EquipmentStatus.NORMAL,
      description: '客用电梯',
    },
  });

  console.log('Seed data created successfully:');
  console.log({
    admin: admin.email,
    technician: technician.email,
    requester: requester.email,
    equipment: [equipment1.name, equipment2.name, equipment3.name],
  });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
