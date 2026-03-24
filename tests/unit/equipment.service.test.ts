import { createEquipment, getEquipmentById, updateEquipment, deleteEquipment, getEquipments } from '../../src/services/equipment.service';
import { prisma } from '../../src/config/database';
import { AppError, NotFoundError, ConflictError } from '../../src/utils/error';
import { EquipmentType, EquipmentStatus } from '@prisma/client';

describe('Equipment Service', () => {
  describe('createEquipment', () => {
    it('should create equipment successfully', async () => {
      const equipmentData = {
        name: 'Test Laptop',
        type: EquipmentType.COMPUTER,
        model: 'ThinkPad X1',
        serialNumber: 'SN123456',
        location: 'Office A',
        description: 'Test equipment',
      };

      const result = await createEquipment(equipmentData);

      expect(result).toBeDefined();
      expect(result.name).toBe(equipmentData.name);
      expect(result.serialNumber).toBe(equipmentData.serialNumber);
      expect(result.status).toBe(EquipmentStatus.NORMAL);
    });

    it('should throw error when serial number already exists', async () => {
      const equipmentData = {
        name: 'Test Laptop',
        type: EquipmentType.COMPUTER,
        serialNumber: 'DUPLICATE-SN',
      };

      await createEquipment(equipmentData);

      await expect(createEquipment(equipmentData)).rejects.toThrow(ConflictError);
    });
  });

  describe('getEquipmentById', () => {
    it('should return equipment by id', async () => {
      const equipment = await prisma.equipment.create({
        data: {
          name: 'Test Server',
          type: EquipmentType.SERVER,
        },
      });

      const result = await getEquipmentById(equipment.id);

      expect(result).toBeDefined();
      expect(result.id).toBe(equipment.id);
    });

    it('should throw NotFoundError when equipment does not exist', async () => {
      await expect(getEquipmentById('non-existent-id')).rejects.toThrow(NotFoundError);
    });
  });

  describe('updateEquipment', () => {
    it('should update equipment successfully', async () => {
      const equipment = await prisma.equipment.create({
        data: {
          name: 'Old Name',
          type: EquipmentType.COMPUTER,
        },
      });

      const result = await updateEquipment(equipment.id, { name: 'New Name' });

      expect(result.name).toBe('New Name');
    });

    it('should throw error when updating to existing serial number', async () => {
      await prisma.equipment.create({
        data: {
          name: 'Equipment 1',
          type: EquipmentType.COMPUTER,
          serialNumber: 'SN-001',
        },
      });

      const equipment2 = await prisma.equipment.create({
        data: {
          name: 'Equipment 2',
          type: EquipmentType.COMPUTER,
          serialNumber: 'SN-002',
        },
      });

      await expect(
        updateEquipment(equipment2.id, { serialNumber: 'SN-001' })
      ).rejects.toThrow(ConflictError);
    });
  });

  describe('deleteEquipment', () => {
    it('should delete equipment successfully', async () => {
      const equipment = await prisma.equipment.create({
        data: {
          name: 'To Delete',
          type: EquipmentType.COMPUTER,
        },
      });

      await deleteEquipment(equipment.id);

      const deleted = await prisma.equipment.findUnique({
        where: { id: equipment.id },
      });

      expect(deleted).toBeNull();
    });

    it('should throw error when equipment has work orders', async () => {
      const user = await prisma.user.create({
        data: {
          email: 'test@example.com',
          password: 'password',
          name: 'Test User',
        },
      });

      const equipment = await prisma.equipment.create({
        data: {
          name: 'With WorkOrder',
          type: EquipmentType.COMPUTER,
        },
      });

      await prisma.workOrder.create({
        data: {
          title: 'Test WorkOrder',
          description: 'Test',
          equipmentId: equipment.id,
          createdById: user.id,
          priority: 'MEDIUM',
        },
      });

      await expect(deleteEquipment(equipment.id)).rejects.toThrow(AppError);
    });
  });

  describe('getEquipments', () => {
    it('should return paginated equipment list', async () => {
      // 创建测试数据
      await prisma.equipment.createMany({
        data: [
          { name: 'Laptop 1', type: EquipmentType.COMPUTER },
          { name: 'Laptop 2', type: EquipmentType.COMPUTER },
          { name: 'Printer', type: EquipmentType.PRINTER },
        ],
      });

      const result = await getEquipments({ page: 1, limit: 2 });

      expect(result.data).toHaveLength(2);
      expect(result.meta.total).toBe(3);
      expect(result.meta.totalPages).toBe(2);
    });

    it('should filter by type', async () => {
      await prisma.equipment.createMany({
        data: [
          { name: 'Laptop', type: EquipmentType.COMPUTER },
          { name: 'Printer', type: EquipmentType.PRINTER },
        ],
      });

      const result = await getEquipments({ page: 1, limit: 10, type: EquipmentType.COMPUTER });

      expect(result.data).toHaveLength(1);
      expect(result.data[0].type).toBe(EquipmentType.COMPUTER);
    });
  });
});
