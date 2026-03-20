import { Repository, QueryRunner } from 'typeorm';
import { AppDataSource } from '../data-source';
import { WorkOrder } from '../models/WorkOrder';
import { Equipment } from '../models/Equipment';
import { AppError } from '../middleware/error.middleware';
import {
  CreateWorkOrderInput,
  UpdateWorkOrderInput,
  AssignWorkOrderInput,
  CompleteWorkOrderInput,
} from '../validators/workorder.validators';
import { WorkOrderStatus, EquipmentStatus, OperationType } from '../models/enums';
import { OperationLog } from '../models/OperationLog';
import { v4 as uuidv4 } from 'uuid';

export class WorkOrderService {
  private workOrderRepository: Repository<WorkOrder>;
  private equipmentRepository: Repository<Equipment>;

  constructor() {
    this.workOrderRepository = AppDataSource.getRepository(WorkOrder);
    this.equipmentRepository = AppDataSource.getRepository(Equipment);
  }

  private generateOrderNumber(): string {
    const timestamp = Date.now().toString(36).toUpperCase();
    const random = uuidv4().substring(0, 6).toUpperCase();
    return `WO-${timestamp}-${random}`;
  }

  async createWorkOrder(
    input: CreateWorkOrderInput & { applicantId: string }
  ): Promise<WorkOrder> {
    const equipment = await this.equipmentRepository.findOne({
      where: { id: input.equipmentId },
    });

    if (!equipment) {
      throw new AppError('Equipment not found', 404);
    }

    const workOrder = this.workOrderRepository.create({
      ...input,
      orderNumber: this.generateOrderNumber(),
      status: WorkOrderStatus.PENDING_ASSIGNMENT,
    });

    return this.workOrderRepository.save(workOrder);
  }

  async findAll(
    page = 1,
    limit = 10,
    status?: WorkOrderStatus,
    userId?: string,
    userRole?: string
  ): Promise<{ workOrders: WorkOrder[]; total: number }> {
    const queryBuilder = this.workOrderRepository
      .createQueryBuilder('workOrder')
      .leftJoinAndSelect('workOrder.applicant', 'applicant')
      .leftJoinAndSelect('workOrder.technician', 'technician')
      .leftJoinAndSelect('workOrder.equipment', 'equipment')
      .select([
        'workOrder',
        'applicant.id',
        'applicant.firstName',
        'applicant.lastName',
        'technician.id',
        'technician.firstName',
        'technician.lastName',
        'equipment',
      ]);

    if (status) {
      queryBuilder.andWhere('workOrder.status = :status', { status });
    }

    if (userId && userRole) {
      if (userRole === 'applicant') {
        queryBuilder.andWhere('workOrder.applicantId = :userId', { userId });
      } else if (userRole === 'technician') {
        queryBuilder.andWhere(
          '(workOrder.technicianId = :userId OR workOrder.status = :pendingStatus)',
          { userId, pendingStatus: WorkOrderStatus.PENDING_ASSIGNMENT }
        );
      }
    }

    queryBuilder
      .orderBy('workOrder.createdAt', 'DESC')
      .skip((page - 1) * limit)
      .take(limit);

    const [workOrders, total] = await queryBuilder.getManyAndCount();

    return { workOrders, total };
  }

  async findById(id: string): Promise<WorkOrder> {
    const workOrder = await this.workOrderRepository.findOne({
      where: { id },
      relations: ['applicant', 'technician', 'equipment'],
      select: {
        applicant: {
          id: true,
          firstName: true,
          lastName: true,
          email: true,
        },
        technician: {
          id: true,
          firstName: true,
          lastName: true,
          email: true,
        },
      },
    });

    if (!workOrder) {
      throw new AppError('Work order not found', 404);
    }

    return workOrder;
  }

  async updateWorkOrder(id: string, input: UpdateWorkOrderInput): Promise<WorkOrder> {
    const workOrder = await this.findById(id);
    Object.assign(workOrder, input);
    return this.workOrderRepository.save(workOrder);
  }

  async assignWorkOrder(
    id: string,
    input: AssignWorkOrderInput
  ): Promise<WorkOrder> {
    const queryRunner: QueryRunner = AppDataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const workOrder = await queryRunner.manager.findOne(WorkOrder, {
        where: { id },
        relations: ['equipment'],
      });

      if (!workOrder) {
        throw new AppError('Work order not found', 404);
      }

      if (workOrder.status !== WorkOrderStatus.PENDING_ASSIGNMENT) {
        throw new AppError('Work order has already been assigned', 400);
      }

      workOrder.technicianId = input.technicianId;
      workOrder.status = WorkOrderStatus.IN_PROGRESS;

      if (workOrder.equipment) {
        workOrder.equipment.status = EquipmentStatus.IN_REPAIR;
        await queryRunner.manager.save(workOrder.equipment);
      }

      await queryRunner.manager.save(workOrder);

      const operationLog = queryRunner.manager.create(OperationLog, {
        operationType: OperationType.STATUS_CHANGE,
        resourceType: 'workOrder',
        resourceId: id,
        details: {
          fromStatus: WorkOrderStatus.PENDING_ASSIGNMENT,
          toStatus: WorkOrderStatus.IN_PROGRESS,
          technicianId: input.technicianId,
        },
      });
      await queryRunner.manager.save(operationLog);

      await queryRunner.commitTransaction();

      return this.findById(id);
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async completeWorkOrder(
    id: string,
    input: CompleteWorkOrderInput
  ): Promise<WorkOrder> {
    const queryRunner: QueryRunner = AppDataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const workOrder = await queryRunner.manager.findOne(WorkOrder, {
        where: { id },
        relations: ['equipment'],
      });

      if (!workOrder) {
        throw new AppError('Work order not found', 404);
      }

      if (workOrder.status !== WorkOrderStatus.IN_PROGRESS) {
        throw new AppError('Work order is not in progress', 400);
      }

      workOrder.status = WorkOrderStatus.COMPLETED;
      workOrder.repairNotes = input.repairNotes;
      workOrder.completedAt = new Date();

      if (workOrder.equipment) {
        workOrder.equipment.status = EquipmentStatus.ACTIVE;
        workOrder.equipment.lastMaintenanceDate = new Date();
        await queryRunner.manager.save(workOrder.equipment);
      }

      await queryRunner.manager.save(workOrder);

      const operationLog = queryRunner.manager.create(OperationLog, {
        operationType: OperationType.STATUS_CHANGE,
        resourceType: 'workOrder',
        resourceId: id,
        details: {
          fromStatus: WorkOrderStatus.IN_PROGRESS,
          toStatus: WorkOrderStatus.COMPLETED,
        },
      });
      await queryRunner.manager.save(operationLog);

      await queryRunner.commitTransaction();

      return this.findById(id);
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async deleteWorkOrder(id: string): Promise<void> {
    const result = await this.workOrderRepository.delete(id);

    if (result.affected === 0) {
      throw new AppError('Work order not found', 404);
    }
  }
}