import { PrismaClient, UserRole, UserStatus, EquipmentType, EquipmentStatus } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('开始种子数据...');

  // 清空现有数据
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
      phone: '13800138000',
      role: UserRole.ADMIN,
      status: UserStatus.ACTIVE,
    },
  });
  console.log('创建管理员:', admin.email);

  // 创建技术员
  const techPassword = await bcrypt.hash('tech123', 10);
  const technician1 = await prisma.user.create({
    data: {
      email: 'tech1@assetflow.com',
      password: techPassword,
      name: '张工程师',
      phone: '13800138001',
      role: UserRole.TECHNICIAN,
      status: UserStatus.ACTIVE,
    },
  });
  const technician2 = await prisma.user.create({
    data: {
      email: 'tech2@assetflow.com',
      password: techPassword,
      name: '李工程师',
      phone: '13800138002',
      role: UserRole.TECHNICIAN,
      status: UserStatus.ACTIVE,
    },
  });
  console.log('创建技术员:', technician1.email, technician2.email);

  // 创建申请人
  const requesterPassword = await bcrypt.hash('requester123', 10);
  const requester1 = await prisma.user.create({
    data: {
      email: 'requester1@assetflow.com',
      password: requesterPassword,
      name: '王员工',
      phone: '13800138003',
      role: UserRole.REQUESTER,
      status: UserStatus.ACTIVE,
    },
  });
  const requester2 = await prisma.user.create({
    data: {
      email: 'requester2@assetflow.com',
      password: requesterPassword,
      name: '赵员工',
      phone: '13800138004',
      role: UserRole.REQUESTER,
      status: UserStatus.ACTIVE,
    },
  });
  console.log('创建申请人:', requester1.email, requester2.email);

  // 创建设备
  const equipment1 = await prisma.equipment.create({
    data: {
      name: 'ThinkPad X1 Carbon',
      type: EquipmentType.COMPUTER,
      model: 'Gen 11',
      serialNumber: 'SN2024001',
      location: 'A栋 301室',
      status: EquipmentStatus.NORMAL,
      purchaseDate: new Date('2023-01-15'),
      warrantyExpiry: new Date('2026-01-15'),
      description: '高性能商务笔记本',
    },
  });
  const equipment2 = await prisma.equipment.create({
    data: {
      name: 'HP LaserJet Pro',
      type: EquipmentType.PRINTER,
      model: 'M404n',
      serialNumber: 'SN2024002',
      location: 'A栋 302室',
      status: EquipmentStatus.NORMAL,
      purchaseDate: new Date('2023-03-20'),
      warrantyExpiry: new Date('2026-03-20'),
      description: '黑白激光打印机',
    },
  });
  const equipment3 = await prisma.equipment.create({
    data: {
      name: 'Cisco Switch',
      type: EquipmentType.NETWORK,
      model: 'Catalyst 2960',
      serialNumber: 'SN2024003',
      location: '机房 A',
      status: EquipmentStatus.NORMAL,
      purchaseDate: new Date('2022-06-10'),
      warrantyExpiry: new Date('2025-06-10'),
      description: '24口千兆交换机',
    },
  });
  const equipment4 = await prisma.equipment.create({
    data: {
      name: 'Dell PowerEdge',
      type: EquipmentType.SERVER,
      model: 'R750',
      serialNumber: 'SN2024004',
      location: '机房 B',
      status: EquipmentStatus.NORMAL,
      purchaseDate: new Date('2023-08-01'),
      warrantyExpiry: new Date('2026-08-01'),
      description: '应用服务器',
    },
  });
  console.log('创建设备:', equipment1.name, equipment2.name, equipment3.name, equipment4.name);

  console.log('种子数据创建完成!');
  console.log('\n测试账号:');
  console.log('管理员: admin@assetflow.com / admin123');
  console.log('技术员: tech1@assetflow.com / tech123');
  console.log('申请人: requester1@assetflow.com / requester123');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
