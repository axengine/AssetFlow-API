import { WorkOrderRepository, CreateWorkOrderInput, UpdateWorkOrderInput, WorkOrderQueryOptions } from '../repositories/workOrderRepository';
import { DeviceRepository } from '../repositories/deviceRepository';
import { UserRepository } from '../repositories/userRepository';
import { WorkOrder, WorkOrderStatus, UserRole } from '../types';
import { NotFoundError, ValidationError, ForbiddenError } from '../utils/errors';

export class WorkOrderService {
  private workOrderRepository: WorkOrderRepository;
  private deviceRepository: DeviceRepository;
  private userRepository: UserRepository;

  constructor(
    workOrderRepository: WorkOrderRepository,
    deviceRepository: DeviceRepository,
    userRepository: UserRepository
  ) {
    this.workOrderRepository = workOrderRepository;
    this.deviceRepository = deviceRepository;
    this.userRepository = userRepository;
  }

  async createWorkOrder(
    input: Omit<CreateWorkOrderInput, 'applicant_id'>,
    applicantId: string
  ): Promise<WorkOrder> {
    const device = await this.deviceRepository.findById(input.device_id);
    if (!device) {
      throw new ValidationError('Device not found');
    }

    const applicant = await this.userRepository.findById(applicantId);
    if (!applicant) {
      throw new ValidationError('Applicant not found');
    }

    return await this.workOrderRepository.create({
      ...input,
      applicant_id: applicantId,
    });
  }

  async getWorkOrderById(id: string): Promise<{
    workOrder: WorkOrder;
    device: {
      id: string;
      name: string;
      serial_number: string;
      location: string;
      status: string;
    };
    applicant: {
      id: string;
      username: string;
      email: string;
    };
    technician: {
      id: string;
      username: string;
      email: string;
    } | null;
  }> {
    const result = await this.workOrderRepository.findByIdWithDetails(id);

    if (!result) {
      throw new NotFoundError('Work order');
    }

    return result;
  }

  async getAllWorkOrders(options: WorkOrderQueryOptions): Promise<{
    workOrders: WorkOrder[];
    total: number;
    page: number;
    limit: number;
    total_pages: number;
  }> {
    const { page = 1, limit = 10 } = options;
    const { workOrders, total } = await this.workOrderRepository.findAll(options);

    return {
      workOrders,
      total,
      page,
      limit,
      total_pages: Math.ceil(total / limit),
    };
  }

  async updateWorkOrder(
    id: string,
    input: UpdateWorkOrderInput,
    userId: string,
    userRole: string
  ): Promise<WorkOrder> {
    const workOrder = await this.workOrderRepository.findById(id);

    if (!workOrder) {
      throw new NotFoundError('Work order');
    }

    if (
      userRole !== UserRole.ADMIN &&
      workOrder.applicant_id !== userId
    ) {
      throw new ForbiddenError('You can only update your own work orders');
    }

    return await this.workOrderRepository.update(id, input);
  }

  async assignTechnician(
    workOrderId: string,
    technicianId: string
  ): Promise<WorkOrder> {
    const technician = await this.userRepository.findById(technicianId);

    if (!technician) {
      throw new ValidationError('Technician not found');
    }

    if (technician.role !== UserRole.TECHNICIAN && technician.role !== UserRole.ADMIN) {
      throw new ValidationError('User is not a technician');
    }

    return await this.workOrderRepository.assignTechnician(
      workOrderId,
      technicianId
    );
  }

  async updateWorkOrderStatus(
    id: string,
    status: WorkOrderStatus,
    notes: string | undefined,
    userId: string,
    userRole: string
  ): Promise<WorkOrder> {
    const workOrder = await this.workOrderRepository.findById(id);

    if (!workOrder) {
      throw new NotFoundError('Work order');
    }

    if (status === WorkOrderStatus.COMPLETED) {
      if (
        userRole !== UserRole.ADMIN &&
        workOrder.technician_id !== userId
      ) {
        throw new ForbiddenError(
          'Only assigned technician or admin can complete the work order'
        );
      }

      return await this.workOrderRepository.completeWorkOrderWithTransaction(
        id,
        workOrder.device_id,
        notes
      );
    }

    if (
      status === WorkOrderStatus.IN_PROGRESS &&
      userRole !== UserRole.ADMIN &&
      workOrder.technician_id !== userId
    ) {
      throw new ForbiddenError(
        'Only assigned technician or admin can start the work order'
      );
    }

    return await this.workOrderRepository.updateStatus(id, status, notes);
  }

  async deleteWorkOrder(
    id: string,
    userId: string,
    userRole: string
  ): Promise<void> {
    const workOrder = await this.workOrderRepository.findById(id);

    if (!workOrder) {
      throw new NotFoundError('Work order');
    }

    if (
      userRole !== UserRole.ADMIN &&
      workOrder.applicant_id !== userId
    ) {
      throw new ForbiddenError('You can only delete your own work orders');
    }

    await this.workOrderRepository.delete(id);
  }
}
