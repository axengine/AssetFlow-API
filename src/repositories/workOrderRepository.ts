import { PoolClient, query, transaction } from '../database/connection';
import { WorkOrder, WorkOrderStatus, DeviceStatus } from '../types';
import { NotFoundError, ConflictError, DatabaseError, ValidationError } from '../utils/errors';

export interface CreateWorkOrderInput {
  title: string;
  description: string;
  device_id: string;
  applicant_id: string;
  priority?: 'low' | 'medium' | 'high' | 'urgent';
}

export interface UpdateWorkOrderInput {
  title?: string;
  description?: string;
  priority?: 'low' | 'medium' | 'high' | 'urgent';
  notes?: string;
}

export interface WorkOrderQueryOptions {
  page?: number;
  limit?: number;
  status?: WorkOrderStatus;
  priority?: 'low' | 'medium' | 'high' | 'urgent';
  applicant_id?: string;
  technician_id?: string;
  device_id?: string;
}

export class WorkOrderRepository {
  async create(input: CreateWorkOrderInput): Promise<WorkOrder> {
    try {
      const result = await query<WorkOrder>(
        `INSERT INTO work_orders 
         (title, description, device_id, applicant_id, priority) 
         VALUES ($1, $2, $3, $4, $5) 
         RETURNING *`,
        [
          input.title,
          input.description,
          input.device_id,
          input.applicant_id,
          input.priority || 'medium',
        ]
      );

      return result.rows[0];
    } catch (error: unknown) {
      const pgError = error as { code?: string };
      if (pgError.code === '23503') {
        throw new ValidationError('Invalid device_id or applicant_id');
      }
      throw new DatabaseError('Failed to create work order');
    }
  }

  async findById(id: string): Promise<WorkOrder | null> {
    const result = await query<WorkOrder>('SELECT * FROM work_orders WHERE id = $1', [id]);
    return result.rows[0] || null;
  }

  async findByIdWithDetails(id: string): Promise<{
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
  } | null> {
    const result = await query<{
      work_order: WorkOrder;
      device_id: string;
      device_name: string;
      device_serial_number: string;
      device_location: string;
      device_status: string;
      applicant_id: string;
      applicant_username: string;
      applicant_email: string;
      technician_id: string | null;
      technician_username: string | null;
      technician_email: string | null;
    }>(
      `SELECT 
        wo.* as work_order,
        d.id as device_id,
        d.name as device_name,
        d.serial_number as device_serial_number,
        d.location as device_location,
        d.status as device_status,
        u1.id as applicant_id,
        u1.username as applicant_username,
        u1.email as applicant_email,
        u2.id as technician_id,
        u2.username as technician_username,
        u2.email as technician_email
       FROM work_orders wo
       JOIN devices d ON wo.device_id = d.id
       JOIN users u1 ON wo.applicant_id = u1.id
       LEFT JOIN users u2 ON wo.technician_id = u2.id
       WHERE wo.id = $1`,
      [id]
    );

    if (result.rows.length === 0) {
      return null;
    }

    const row = result.rows[0];

    return {
      workOrder: row.work_order,
      device: {
        id: row.device_id,
        name: row.device_name,
        serial_number: row.device_serial_number,
        location: row.device_location,
        status: row.device_status,
      },
      applicant: {
        id: row.applicant_id,
        username: row.applicant_username,
        email: row.applicant_email,
      },
      technician: row.technician_id
        ? {
            id: row.technician_id,
            username: row.technician_username!,
            email: row.technician_email!,
          }
        : null,
    };
  }

  async findAll(
    options: WorkOrderQueryOptions
  ): Promise<{ workOrders: WorkOrder[]; total: number }> {
    const {
      page = 1,
      limit = 10,
      status,
      priority,
      applicant_id,
      technician_id,
      device_id,
    } = options;

    const conditions: string[] = [];
    const params: unknown[] = [];
    let paramIndex = 1;

    if (status) {
      conditions.push(`status = $${paramIndex++}`);
      params.push(status);
    }

    if (priority) {
      conditions.push(`priority = $${paramIndex++}`);
      params.push(priority);
    }

    if (applicant_id) {
      conditions.push(`applicant_id = $${paramIndex++}`);
      params.push(applicant_id);
    }

    if (technician_id) {
      conditions.push(`technician_id = $${paramIndex++}`);
      params.push(technician_id);
    }

    if (device_id) {
      conditions.push(`device_id = $${paramIndex++}`);
      params.push(device_id);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    const countResult = await query<{ count: string }>(
      `SELECT COUNT(*) FROM work_orders ${whereClause}`,
      params
    );
    const total = parseInt(countResult.rows[0].count, 10);

    const offset = (page - 1) * limit;
    const result = await query<WorkOrder>(
      `SELECT * FROM work_orders ${whereClause} 
       ORDER BY 
         CASE priority 
           WHEN 'urgent' THEN 1 
           WHEN 'high' THEN 2 
           WHEN 'medium' THEN 3 
           WHEN 'low' THEN 4 
         END,
         created_at DESC 
       LIMIT $${paramIndex++} OFFSET $${paramIndex}`,
      [...params, limit, offset]
    );

    return { workOrders: result.rows, total };
  }

  async update(id: string, input: UpdateWorkOrderInput): Promise<WorkOrder> {
    const updates: string[] = [];
    const values: unknown[] = [];
    let paramIndex = 1;

    if (input.title) {
      updates.push(`title = $${paramIndex++}`);
      values.push(input.title);
    }

    if (input.description) {
      updates.push(`description = $${paramIndex++}`);
      values.push(input.description);
    }

    if (input.priority) {
      updates.push(`priority = $${paramIndex++}`);
      values.push(input.priority);
    }

    if (input.notes !== undefined) {
      updates.push(`notes = $${paramIndex++}`);
      values.push(input.notes);
    }

    if (updates.length === 0) {
      const workOrder = await this.findById(id);
      if (!workOrder) {
        throw new NotFoundError('Work order');
      }
      return workOrder;
    }

    values.push(id);

    const result = await query<WorkOrder>(
      `UPDATE work_orders SET ${updates.join(', ')} 
       WHERE id = $${paramIndex} 
       RETURNING *`,
      values
    );

    if (result.rows.length === 0) {
      throw new NotFoundError('Work order');
    }

    return result.rows[0];
  }

  async assignTechnician(
    id: string,
    technicianId: string
  ): Promise<WorkOrder> {
    const workOrder = await this.findById(id);

    if (!workOrder) {
      throw new NotFoundError('Work order');
    }

    if (workOrder.status !== WorkOrderStatus.PENDING) {
      throw new ConflictError(
        'Work order must be in pending status to assign a technician'
      );
    }

    const result = await query<WorkOrder>(
      `UPDATE work_orders 
       SET technician_id = $1, status = $2 
       WHERE id = $3 
       RETURNING *`,
      [technicianId, WorkOrderStatus.ASSIGNED, id]
    );

    return result.rows[0];
  }

  async updateStatus(
    id: string,
    status: WorkOrderStatus,
    notes?: string
  ): Promise<WorkOrder> {
    const workOrder = await this.findById(id);

    if (!workOrder) {
      throw new NotFoundError('Work order');
    }

    this.validateStatusTransition(workOrder.status, status);

    const completedAt = status === WorkOrderStatus.COMPLETED ? new Date() : null;

    const result = await query<WorkOrder>(
      `UPDATE work_orders 
       SET status = $1, notes = COALESCE($2, notes), completed_at = $3 
       WHERE id = $4 
       RETURNING *`,
      [status, notes, completedAt, id]
    );

    return result.rows[0];
  }

  async completeWorkOrderWithTransaction(
    workOrderId: string,
    deviceId: string,
    notes?: string
  ): Promise<WorkOrder> {
    return await transaction(async (client: PoolClient) => {
      const workOrderResult = await client.query<WorkOrder>(
        `UPDATE work_orders 
         SET status = $1, notes = COALESCE($2, notes), completed_at = $3 
         WHERE id = $4 
         RETURNING *`,
        [WorkOrderStatus.COMPLETED, notes, new Date(), workOrderId]
      );

      if (workOrderResult.rows.length === 0) {
        throw new NotFoundError('Work order');
      }

      await client.query(
        'UPDATE devices SET status = $1 WHERE id = $2',
        [DeviceStatus.REPAIRED, deviceId]
      );

      return workOrderResult.rows[0];
    });
  }

  private validateStatusTransition(
    currentStatus: WorkOrderStatus,
    newStatus: WorkOrderStatus
  ): void {
    const validTransitions: Record<WorkOrderStatus, WorkOrderStatus[]> = {
      [WorkOrderStatus.PENDING]: [
        WorkOrderStatus.ASSIGNED,
        WorkOrderStatus.CANCELLED,
      ],
      [WorkOrderStatus.ASSIGNED]: [
        WorkOrderStatus.IN_PROGRESS,
        WorkOrderStatus.CANCELLED,
      ],
      [WorkOrderStatus.IN_PROGRESS]: [
        WorkOrderStatus.COMPLETED,
        WorkOrderStatus.CANCELLED,
      ],
      [WorkOrderStatus.COMPLETED]: [],
      [WorkOrderStatus.CANCELLED]: [],
    };

    if (!validTransitions[currentStatus].includes(newStatus)) {
      throw new ConflictError(
        `Cannot transition from ${currentStatus} to ${newStatus}`
      );
    }
  }

  async delete(id: string): Promise<void> {
    const result = await query('DELETE FROM work_orders WHERE id = $1', [id]);

    if (result.rowCount === 0) {
      throw new NotFoundError('Work order');
    }
  }
}
