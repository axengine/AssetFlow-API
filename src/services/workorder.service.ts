import * as workOrderRepository from '../repositories/workOrder.repository';
import * as equipmentRepository from '../repositories/equipment.repository';
import * as userRepository from '../repositories/user.repository';
import { NotFoundError, ValidationError, ForbiddenError } from '../utils/errors';
import { WorkOrder, WorkOrderStatus, UserRole } from '../types';
import {
  CreateWorkOrderInput,
  UpdateWorkOrderInput,
  UpdateStatusInput,
} from '../validators/workOrder.validator';

export const createWorkOrder = async (
  input: CreateWorkOrderInput,
  applicantId: string
): Promise<WorkOrder> => {
  const equipment = await equipmentRepository.findById(input.equipmentId);
  if (!equipment) {
    throw new NotFoundError('Equipment');
  }

  return workOrderRepository.create({
    equipmentId: input.equipmentId,
    applicantId,
    title: input.title,
    description: input.description,
    priority: input.priority,
    faultType: input.faultType,
  });
};

export const getWorkOrderById = async (id: string) => {
  const workOrder = await workOrderRepository.findByIdWithDetails(id);
  if (!workOrder) {
    throw new NotFoundError('Work order');
  }
  return workOrder;
};

export const getAllWorkOrders = async (
  page: number,
  limit: number,
  filters?: {
    status?: WorkOrderStatus;
    priority?: string;
    applicantId?: string;
    technicianId?: string;
    equipmentId?: string;
  }
) => {
  return workOrderRepository.findAll(page, limit, filters);
};

export const updateWorkOrder = async (
  id: string,
  input: UpdateWorkOrderInput,
  userId: string,
  userRole: UserRole
): Promise<WorkOrder> => {
  const workOrder = await workOrderRepository.findById(id);
  if (!workOrder) {
    throw new NotFoundError('Work order');
  }

  if (userRole === UserRole.APPLICANT && workOrder.applicant_id !== userId) {
    throw new ForbiddenError('You can only update your own work orders');
  }

  if (workOrder.status !== WorkOrderStatus.PENDING) {
    throw new ValidationError('Can only update pending work orders');
  }

  return workOrderRepository.update(id, {
    title: input.title,
    description: input.description,
    priority: input.priority,
    faultType: input.faultType,
  });
};

export const assignWorkOrder = async (
  id: string,
  technicianId: string
): Promise<WorkOrder> => {
  const workOrder = await workOrderRepository.findById(id);
  if (!workOrder) {
    throw new NotFoundError('Work order');
  }

  if (workOrder.status !== WorkOrderStatus.PENDING) {
    throw new ValidationError('Can only assign pending work orders');
  }

  const technician = await userRepository.findById(technicianId);
  if (!technician) {
    throw new NotFoundError('Technician');
  }

  if (technician.role !== UserRole.TECHNICIAN) {
    throw new ValidationError('Assigned user must be a technician');
  }

  if (!technician.is_active) {
    throw new ValidationError('Technician is not active');
  }

  return workOrderRepository.assign(id, technicianId);
};

export const updateWorkOrderStatus = async (
  id: string,
  input: UpdateStatusInput,
  userId: string,
  userRole: UserRole
): Promise<WorkOrder> => {
  const workOrder = await workOrderRepository.findById(id);
  if (!workOrder) {
    throw new NotFoundError('Work order');
  }

  const validTransitions: Record<WorkOrderStatus, WorkOrderStatus[]> = {
    [WorkOrderStatus.PENDING]: [WorkOrderStatus.ASSIGNED, WorkOrderStatus.CANCELLED],
    [WorkOrderStatus.ASSIGNED]: [WorkOrderStatus.IN_PROGRESS, WorkOrderStatus.CANCELLED],
    [WorkOrderStatus.IN_PROGRESS]: [WorkOrderStatus.COMPLETED, WorkOrderStatus.CANCELLED],
    [WorkOrderStatus.COMPLETED]: [],
    [WorkOrderStatus.CANCELLED]: [],
  };

  if (!validTransitions[workOrder.status].includes(input.status)) {
    throw new ValidationError(
      `Cannot transition from ${workOrder.status} to ${input.status}`
    );
  }

  if (input.status === WorkOrderStatus.IN_PROGRESS) {
    if (userRole !== UserRole.TECHNICIAN) {
      throw new ForbiddenError('Only technicians can start work on orders');
    }
    if (workOrder.technician_id !== userId) {
      throw new ForbiddenError('You can only start work on orders assigned to you');
    }
  }

  if (input.status === WorkOrderStatus.COMPLETED) {
    if (userRole !== UserRole.TECHNICIAN) {
      throw new ForbiddenError('Only technicians can complete work orders');
    }
    if (workOrder.technician_id !== userId) {
      throw new ForbiddenError('You can only complete orders assigned to you');
    }
    if (!input.resolutionNotes) {
      throw new ValidationError('Resolution notes are required when completing a work order');
    }
  }

  return workOrderRepository.updateStatus(id, input.status, input.resolutionNotes);
};

export const cancelWorkOrder = async (
  id: string,
  userId: string,
  userRole: UserRole
): Promise<WorkOrder> => {
  const workOrder = await workOrderRepository.findById(id);
  if (!workOrder) {
    throw new NotFoundError('Work order');
  }

  if (workOrder.status === WorkOrderStatus.COMPLETED) {
    throw new ValidationError('Cannot cancel a completed work order');
  }

  if (workOrder.status === WorkOrderStatus.CANCELLED) {
    throw new ValidationError('Work order is already cancelled');
  }

  if (userRole === UserRole.APPLICANT && workOrder.applicant_id !== userId) {
    throw new ForbiddenError('You can only cancel your own work orders');
  }

  return workOrderRepository.updateStatus(id, WorkOrderStatus.CANCELLED);
};

export const deleteWorkOrder = async (id: string): Promise<void> => {
  const workOrder = await workOrderRepository.findById(id);
  if (!workOrder) {
    throw new NotFoundError('Work order');
  }

  if (workOrder.status !== WorkOrderStatus.PENDING && workOrder.status !== WorkOrderStatus.CANCELLED) {
    throw new ValidationError('Can only delete pending or cancelled work orders');
  }

  const deleted = await workOrderRepository.remove(id);
  if (!deleted) {
    throw new NotFoundError('Work order');
  }
};

export const getMyWorkOrders = async (
  userId: string,
  page: number,
  limit: number
) => {
  return workOrderRepository.findByApplicant(userId, page, limit);
};

export const getAssignedWorkOrders = async (
  technicianId: string,
  page: number,
  limit: number
) => {
  return workOrderRepository.findByTechnician(technicianId, page, limit);
};
