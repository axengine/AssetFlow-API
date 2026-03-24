import { PoolClient, QueryResultRow } from 'pg';
import { query, transaction } from '../database/connection';
import { WorkOrder, WorkOrderStatus, EquipmentStatus } from '../types';
import { updateStatusWithClient as updateEquipmentStatus } from './equipment.repository';

interface WorkOrderRow extends QueryResultRow {
  id: string;
  equipment_id: string;
  applicant_id: string;
  technician_id: string | null;
  title: string;
  description: string;
  status: WorkOrderStatus;
  priority: string;
  fault_type: string;
  assigned_at: Date | null;
  started_at: Date | null;
  completed_at: Date | null;
  resolution_notes: string | null;
  created_at: Date;
  updated_at: Date;
}

interface WorkOrderWithDetailsRow extends WorkOrderRow {
  equipment_name: string;
  equipment_serial_number: string;
  applicant_name: string;
  technician_name: string | null;
}

const mapRowToWorkOrder = (row: WorkOrderRow): WorkOrder => ({
  id: row.id,
  equipment_id: row.equipment_id,
  applicant_id: row.applicant_id,
  technician_id: row.technician_id || undefined,
  title: row.title,
  description: row.description,
  status: row.status,
  priority: row.priority as WorkOrder['priority'],
  fault_type: row.fault_type,
  assigned_at: row.assigned_at || undefined,
  started_at: row.started_at || undefined,
  completed_at: row.completed_at || undefined,
  resolution_notes: row.resolution_notes || undefined,
  created_at: row.created_at,
  updated_at: row.updated_at,
});

const mapRowToWorkOrderWithDetails = (row: WorkOrderWithDetailsRow) => ({
  ...mapRowToWorkOrder(row),
  equipment: {
    name: row.equipment_name,
    serialNumber: row.equipment_serial_number,
  },
  applicant: {
    name: row.applicant_name,
  },
  technician: row.technician_name ? { name: row.technician_name } : null,
});

export const findById = async (id: string): Promise<WorkOrder | null> => {
  const result = await query<WorkOrderRow>(
    'SELECT * FROM work_orders WHERE id = $1',
    [id]
  );
  return result.rows[0] ? mapRowToWorkOrder(result.rows[0]) : null;
};

export const findByIdWithDetails = async (id: string) => {
  const result = await query<WorkOrderWithDetailsRow>(
    `SELECT wo.*, 
       e.name as equipment_name, 
       e.serial_number as equipment_serial_number,
       a.full_name as applicant_name,
       t.full_name as technician_name
     FROM work_orders wo
     JOIN equipment e ON wo.equipment_id = e.id
     JOIN users a ON wo.applicant_id = a.id
     LEFT JOIN users t ON wo.technician_id = t.id
     WHERE wo.id = $1`,
    [id]
  );
  return result.rows[0] ? mapRowToWorkOrderWithDetails(result.rows[0]) : null;
};

export const findAll = async (
  page: number = 1,
  limit: number = 10,
  filters?: {
    status?: WorkOrderStatus;
    priority?: string;
    applicantId?: string;
    technicianId?: string;
    equipmentId?: string;
  }
): Promise<{ workOrders: WorkOrder[]; total: number }> => {
  const offset = (page - 1) * limit;
  let whereClause = 'WHERE 1=1';
  const params: (string | number)[] = [];
  let paramIndex = 1;

  if (filters?.status) {
    whereClause += ` AND status = $${paramIndex}`;
    params.push(filters.status);
    paramIndex++;
  }
  if (filters?.priority) {
    whereClause += ` AND priority = $${paramIndex}`;
    params.push(filters.priority);
    paramIndex++;
  }
  if (filters?.applicantId) {
    whereClause += ` AND applicant_id = $${paramIndex}`;
    params.push(filters.applicantId);
    paramIndex++;
  }
  if (filters?.technicianId) {
    whereClause += ` AND technician_id = $${paramIndex}`;
    params.push(filters.technicianId);
    paramIndex++;
  }
  if (filters?.equipmentId) {
    whereClause += ` AND equipment_id = $${paramIndex}`;
    params.push(filters.equipmentId);
    paramIndex++;
  }

  const countResult = await query<{ count: string }>(
    `SELECT COUNT(*)::text as count FROM work_orders ${whereClause}`,
    params
  );
  const total = parseInt(countResult.rows[0].count, 10);

  const result = await query<WorkOrderRow>(
    `SELECT * FROM work_orders ${whereClause} ORDER BY created_at DESC LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`,
    [...params, limit, offset]
  );

  return {
    workOrders: result.rows.map(mapRowToWorkOrder),
    total,
  };
};

export const create = async (data: {
  equipmentId: string;
  applicantId: string;
  title: string;
  description: string;
  priority: string;
  faultType: string;
}): Promise<WorkOrder> => {
  return transaction(async (client) => {
    await client.query(
      'UPDATE equipment SET status = $1 WHERE id = $2',
      [EquipmentStatus.NEEDS_MAINTENANCE, data.equipmentId]
    );

    const result = await client.query<WorkOrderRow>(
      `INSERT INTO work_orders (equipment_id, applicant_id, title, description, priority, fault_type)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [
        data.equipmentId,
        data.applicantId,
        data.title,
        data.description,
        data.priority,
        data.faultType,
      ]
    );
    return mapRowToWorkOrder(result.rows[0]);
  });
};

export const update = async (
  id: string,
  data: {
    title?: string;
    description?: string;
    priority?: string;
    faultType?: string;
  }
): Promise<WorkOrder | null> => {
  const fields: string[] = [];
  const values: (string)[] = [];
  let paramIndex = 1;

  if (data.title !== undefined) {
    fields.push(`title = $${paramIndex}`);
    values.push(data.title);
    paramIndex++;
  }
  if (data.description !== undefined) {
    fields.push(`description = $${paramIndex}`);
    values.push(data.description);
    paramIndex++;
  }
  if (data.priority !== undefined) {
    fields.push(`priority = $${paramIndex}`);
    values.push(data.priority);
    paramIndex++;
  }
  if (data.faultType !== undefined) {
    fields.push(`fault_type = $${paramIndex}`);
    values.push(data.faultType);
    paramIndex++;
  }

  if (fields.length === 0) {
    return findById(id);
  }

  values.push(id);
  const result = await query<WorkOrderRow>(
    `UPDATE work_orders SET ${fields.join(', ')} WHERE id = $${paramIndex} RETURNING *`,
    values
  );
  return result.rows[0] ? mapRowToWorkOrder(result.rows[0]) : null;
};

export const assign = async (
  id: string,
  technicianId: string
): Promise<WorkOrder | null> => {
  const result = await query<WorkOrderRow>(
    `UPDATE work_orders 
     SET technician_id = $1, status = $2, assigned_at = CURRENT_TIMESTAMP 
     WHERE id = $3 
     RETURNING *`,
    [technicianId, WorkOrderStatus.ASSIGNED, id]
  );
  return result.rows[0] ? mapRowToWorkOrder(result.rows[0]) : null;
};

export const updateStatus = async (
  id: string,
  newStatus: WorkOrderStatus,
  resolutionNotes?: string
): Promise<WorkOrder | null> => {
  return transaction(async (client) => {
    const currentResult = await client.query<WorkOrderRow>(
      'SELECT * FROM work_orders WHERE id = $1 FOR UPDATE',
      [id]
    );

    if (currentResult.rows.length === 0) {
      return null;
    }

    const workOrder = mapRowToWorkOrder(currentResult.rows[0]);
    const updates: string[] = ['status = $1'];
    const values: (string | WorkOrderStatus | Date | null)[] = [newStatus];
    let paramIndex = 2;

    if (newStatus === WorkOrderStatus.IN_PROGRESS) {
      updates.push(`started_at = $${paramIndex}`);
      values.push(new Date());
      paramIndex++;
      await updateEquipmentStatus(client, workOrder.equipment_id, EquipmentStatus.UNDER_REPAIR);
    }

    if (newStatus === WorkOrderStatus.COMPLETED) {
      updates.push(`completed_at = $${paramIndex}`);
      values.push(new Date());
      paramIndex++;
      if (resolutionNotes) {
        updates.push(`resolution_notes = $${paramIndex}`);
        values.push(resolutionNotes);
        paramIndex++;
      }
      await updateEquipmentStatus(client, workOrder.equipment_id, EquipmentStatus.NORMAL);
      await client.query(
        'UPDATE equipment SET last_maintenance_date = CURRENT_TIMESTAMP WHERE id = $1',
        [workOrder.equipment_id]
      );
    }

    if (newStatus === WorkOrderStatus.CANCELLED) {
      await updateEquipmentStatus(client, workOrder.equipment_id, EquipmentStatus.NORMAL);
    }

    values.push(id);
    const result = await client.query<WorkOrderRow>(
      `UPDATE work_orders SET ${updates.join(', ')} WHERE id = $${paramIndex} RETURNING *`,
      values
    );

    return result.rows[0] ? mapRowToWorkOrder(result.rows[0]) : null;
  });
};

export const remove = async (id: string): Promise<boolean> => {
  const result = await query('DELETE FROM work_orders WHERE id = $1', [id]);
  return (result.rowCount ?? 0) > 0;
};

export const findByApplicant = async (
  applicantId: string,
  page: number = 1,
  limit: number = 10
): Promise<{ workOrders: WorkOrder[]; total: number }> => {
  return findAll(page, limit, { applicantId });
};

export const findByTechnician = async (
  technicianId: string,
  page: number = 1,
  limit: number = 10
): Promise<{ workOrders: WorkOrder[]; total: number }> => {
  return findAll(page, limit, { technicianId });
};
