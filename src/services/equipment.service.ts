import * as equipmentRepository from '../repositories/equipment.repository';
import { ConflictError, NotFoundError } from '../utils/errors';
import { Equipment, EquipmentStatus } from '../types';
import { CreateEquipmentInput, UpdateEquipmentInput } from '../validators/equipment.validator';

export const createEquipment = async (input: CreateEquipmentInput): Promise<Equipment> => {
  const existing = await equipmentRepository.findBySerialNumber(input.serialNumber);
  if (existing) {
    throw new ConflictError('Equipment with this serial number already exists');
  }

  return equipmentRepository.create({
    name: input.name,
    serialNumber: input.serialNumber,
    category: input.category,
    location: input.location,
    purchaseDate: input.purchaseDate,
    warrantyExpiry: input.warrantyExpiry,
    specifications: input.specifications,
  });
};

export const getEquipmentById = async (id: string): Promise<Equipment> => {
  const equipment = await equipmentRepository.findById(id);
  if (!equipment) {
    throw new NotFoundError('Equipment');
  }
  return equipment;
};

export const getAllEquipment = async (
  page: number,
  limit: number,
  status?: EquipmentStatus,
  category?: string,
  search?: string
) => {
  return equipmentRepository.findAll(page, limit, status, category, search);
};

export const updateEquipment = async (
  id: string,
  input: UpdateEquipmentInput
): Promise<Equipment> => {
  const equipment = await equipmentRepository.update(id, {
    name: input.name,
    category: input.category,
    location: input.location,
    status: input.status,
    purchaseDate: input.purchaseDate,
    warrantyExpiry: input.warrantyExpiry,
    lastMaintenanceDate: input.lastMaintenanceDate,
    specifications: input.specifications,
  });

  if (!equipment) {
    throw new NotFoundError('Equipment');
  }

  return equipment;
};

export const deleteEquipment = async (id: string): Promise<void> => {
  const deleted = await equipmentRepository.remove(id);
  if (!deleted) {
    throw new NotFoundError('Equipment');
  }
};

export const updateEquipmentStatus = async (
  id: string,
  status: EquipmentStatus
): Promise<Equipment> => {
  const equipment = await equipmentRepository.update(id, { status });
  if (!equipment) {
    throw new NotFoundError('Equipment');
  }
  return equipment;
};
