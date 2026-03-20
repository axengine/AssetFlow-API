import { Repository, QueryRunner } from 'typeorm';
import { WorkOrder } from '../models/work-order.model';
import { AppDataSource } from '../data-source';
import { WorkOrderStatus } from '../types';

export class WorkOrderRepository {
  private repository: Repository<WorkOrder>;

  constructor() {
    this.repository = AppDataSource.getRepository(WorkOrder);
  }

  async create(workOrderData: Partial<WorkOrder>): Promise<WorkOrder> {
    const workOrder = this.repository.create(workOrderData);
    return this.repository.save(workOrder);
  }

  async findAll(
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
    const queryBuilder = this.repository.createQueryBuilder('workOrder')
      .leftJoinAndSelect('workOrder.applicant', 'applicant')
      .leftJoinAndSelect('workOrder.technician', 'technician')
      .leftJoinAndSelect('workOrder.device', 'device');

    if (filters?.status) {
      queryBuilder.andWhere('workOrder.status = :status', { status: filters.status });
    }

    if (filters?.applicantId) {
      queryBuilder.andWhere('workOrder.applicantId = :applicantId', {
        applicantId: filters.applicantId,
      });
    }

    if (filters?.technicianId) {
      queryBuilder.andWhere('workOrder.technicianId = :technicianId', {
        technicianId: filters.technicianId,
      });
    }

    if (filters?.deviceId) {
      queryBuilder.andWhere('workOrder.deviceId = :deviceId', {
        deviceId: filters.deviceId,
      });
    }

    if (filters?.search) {
      queryBuilder.andWhere(
        '(workOrder.title ILIKE :search OR workOrder.description ILIKE :search)',
        { search: `%${filters.search}%` }
      );
    }

    queryBuilder.skip((page - 1) * limit).take(limit);
    queryBuilder.orderBy('workOrder.createdAt', 'DESC');

    const [workOrders, total] = await queryBuilder.getManyAndCount();

    return { workOrders, total };
  }

  async findById(id: string): Promise<WorkOrder | null> {
    return this.repository.findOne({
      where: { id },
      relations: ['applicant', 'technician', 'device'],
    });
  }

  async findByOrderNumber(orderNumber: string): Promise<WorkOrder | null> {
    return this.repository.findOne({ where: { orderNumber } });
  }

  async update(id: string, workOrderData: Partial<WorkOrder>): Promise<WorkOrder | null> {
    await this.repository.update(id, workOrderData);
    return this.findById(id);
  }

  async updateWithTransaction(
    queryRunner: QueryRunner,
    id: string,
    workOrderData: Partial<WorkOrder>
  ): Promise<WorkOrder | null> {
    await queryRunner.manager.update(WorkOrder, id, workOrderData);
    return queryRunner.manager.findOne(WorkOrder, {
      where: { id },
      relations: ['applicant', 'technician', 'device'],
    });
  }

  async delete(id: string): Promise<boolean> {
    const result = await this.repository.delete(id);
    return result.affected !== null && result.affected !== undefined && result.affected > 0;
  }

  async getWorkOrderStats(): Promise<{
    total: number;
    pending: number;
    inProgress: number;
    completed: number;
  }> {
    const total = await this.repository.count();
    const pending = await this.repository.count({ where: { status: WorkOrderStatus.PENDING } });
    const inProgress = await this.repository.count({
      where: { status: WorkOrderStatus.IN_PROGRESS },
    });
    const completed = await this.repository.count({
      where: { status: WorkOrderStatus.COMPLETED },
    });

    return { total, pending, inProgress, completed };
  }

  async countByTechnicianId(technicianId: string): Promise<number> {
    return this.repository.count({ where: { technicianId } });
  }

  async countByApplicantId(applicantId: string): Promise<number> {
    return this.repository.count({ where: { applicantId } });
  }
}
