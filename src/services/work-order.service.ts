import { WorkOrderRepository } from '../repositories/work-order.repository';
import { WorkOrder } from '../models/work-order.model';
import { WorkOrderStatus, DeviceStatus, UserRole } from '../types';
import { AppError } from '../middleware/error.middleware';
import { AppDataSource } from '../data-source';
import { DeviceRepository } from '../repositories/device.repository';
import { UserRepository } from '../repositories/user.repository';

export class WorkOrderService {
  private workOrderRepository: WorkOrderRepository;
  private deviceRepository: DeviceRepository;
  private userRepository: UserRepository;

  constructor() {
    this.workOrderRepository = new WorkOrderRepository();
    this.deviceRepository = new DeviceRepository();
    this.userRepository = new UserRepository();
  }

  private generateOrderNumber(): string {
    const timestamp = Date.now().toString();
    const random = Math.floor(Math.random() * 1000)
      .toString()
      .padStart(3, '0');
    return `WO-${timestamp}-${random}`;
  }

  async createWorkOrder(workOrderData: {
    title: string;
    description: string;
    deviceId: string;
    applicantId: string;
    priority?: string;
  }): Promise<WorkOrder> {
    const device = await this.deviceRepository.findById(workOrderData.deviceId);
    if (!device) {
      throw new AppError('Device not found', 404);
    }

    const applicant = await this.userRepository.findById(workOrderData.applicantId);
    if (!applicant) {
      throw new AppError('Applicant not found', 404);
    }

    const orderNumber = this.generateOrderNumber();

    return this.workOrderRepository.create({
      ...workOrderData,
      orderNumber,
      status: WorkOrderStatus.PENDING,
    });
  }

  async getWorkOrders(
    page: number,
    limit: number,
    filters?: {
      status?: WorkOrderStatus;
      applicantId?: string;
      technicianId?: string;
      deviceId?: string;
      search?: string;
    }
  ): Promise<{ workOrders: WorkOrder[]; total: number }> {
    return this.workOrderRepository.findAll(page, limit, filters);
  }

  async getWorkOrderById(id: string): Promise<WorkOrder> {
    const workOrder = await this.workOrderRepository.findById(id);
    if (!workOrder) {
      throw new AppError('Work order not found', 404);
    }
    return workOrder;
  }

  async updateWorkOrder(id: string, workOrderData: Partial<WorkOrder>): Promise<WorkOrder> {
    const workOrder = await this.workOrderRepository.findById(id);
    if (!workOrder) {
      throw new AppError('Work order not found', 404);
    }

    if (workOrderData.technicianId) {
      const technician = await this.userRepository.findById(workOrderData.technicianId);
      if (!technician || technician.role !== UserRole.TECHNICIAN) {
        throw new AppError('Invalid technician', 400);
      }
    }

    const updatedWorkOrder = await this.workOrderRepository.update(id, workOrderData);
    if (!updatedWorkOrder) {
      throw new AppError('Work order not found', 404);
    }
    return updatedWorkOrder;
  }

  async assignWorkOrder(id: string, technicianId: string): Promise<WorkOrder> {
    const workOrder = await this.workOrderRepository.findById(id);
    if (!workOrder) {
      throw new AppError('Work order not found', 404);
    }

    if (workOrder.status !== WorkOrderStatus.PENDING) {
      throw new AppError('Only pending work orders can be assigned', 400);
    }

    const technician = await this.userRepository.findById(technicianId);
    if (!technician || technician.role !== UserRole.TECHNICIAN) {
      throw new AppError('Invalid technician', 400);
    }

    const updatedWorkOrder = await this.workOrderRepository.update(id, {
      technicianId,
      status: WorkOrderStatus.IN_PROGRESS,
    });

    if (!updatedWorkOrder) {
      throw new AppError('Work order not found', 404);
    }

    return updatedWorkOrder;
  }

  async completeWorkOrder(id: string, repairNotes: string): Promise<WorkOrder> {
    const workOrder = await this.workOrderRepository.findById(id);
    if (!workOrder) {
      throw new AppError('Work order not found', 404);
    }

    if (workOrder.status === WorkOrderStatus.COMPLETED) {
      throw new AppError('Work order is already completed', 400);
    }

    const queryRunner = AppDataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const updatedWorkOrder = await this.workOrderRepository.updateWithTransaction(
        queryRunner,
        id,
        {
          status: WorkOrderStatus.COMPLETED,
          repairNotes,
          completedAt: new Date(),
        }
      );

      await queryRunner.manager.update(
        'devices',
        { id: workOrder.deviceId },
        {
          status: DeviceStatus.NORMAL,
          lastMaintenanceDate: new Date(),
        }
      );

      await queryRunner.commitTransaction();

      if (!updatedWorkOrder) {
        throw new AppError('Work order not found', 404);
      }

      return updatedWorkOrder;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async deleteWorkOrder(id: string): Promise<void> {
    const success = await this.workOrderRepository.delete(id);
    if (!success) {
      throw new AppError('Work order not found', 404);
    }
  }

  async getWorkOrderStats() {
    return this.workOrderRepository.getWorkOrderStats();
  }
}
