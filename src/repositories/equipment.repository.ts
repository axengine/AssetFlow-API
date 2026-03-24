import { PoolClient, QueryResultRow } from 'pg';
import { query, getClient } from '../database/connection';
import { Equipment, EquipmentStatus } from '../types';

interface EquipmentRow extends QueryResultRow {
  id: string;
  name: string;
  serial_number: string;
  category: string;
  location: string;
  status: EquipmentStatus;
  purchase_date: Date | null;
  warranty_expiry: Date | null;
  last_maintenance_date: Date | null;
  specifications: Record<string, unknown> | null;
  created_at: Date;
  updated_at: Date;
}

const mapRowToEquipment = (row: EquipmentRow): Equipment => ({
  id: row.id,
  name: row.name,
  serial_number: row.serial_number,
  category: row.category,
  location: row.location,
  status: row.status,
  purchase_date: row.purchase_date || undefined,
  warranty_expiry: row.warranty_expiry || undefined,
  last_maintenance_date: row.last_maintenance_date || undefined,
  specifications: row.specifications || undefined,
  created_at: row.created_at,
  updated_at: row.updated_at,
});

export const findById = async (id: string): Promise<Equipment | null> => {
  const result = await query<EquipmentRow>(
    'SELECT * FROM equipment WHERE id = $1',
    [id]
  );
  return result.rows[0] ? mapRowToEquipment(result.rows[0]) : null;
};

export const findBySerialNumber = async (
  serialNumber: string
): Promise<Equipment | null> => {
  const result = await query<EquipmentRow>(
    'SELECT * FROM equipment WHERE serial_number = $1',
    [serialNumber]
  );
  return result.rows[0] ? mapRowToEquipment(result.rows[0]) : null;
};

export const findAll = async (
  page: number = 1,
  limit: number = 10,
  status?: EquipmentStatus,
  category?: string,
  search?: string
): Promise<{ equipment: Equipment[]; total: number }> => {
  const offset = (page - 1) * limit;
  let whereClause = 'WHERE 1=1';
  const params: (string | number)[] = [];
  let paramIndex = 1;

  if (status) {
    whereClause += ` AND status = $${paramIndex}`;
    params.push(status);
    paramIndex++;
  }

  if (category) {
    whereClause += ` AND category ILIKE $${paramIndex}`;
    params.push(`%${category}%`);
    paramIndex++;
  }

  if (search) {
    whereClause += ` AND (name ILIKE $${paramIndex} OR serial_number ILIKE $${paramIndex} OR location ILIKE $${paramIndex})`;
    params.push(`%${search}%`);
    paramIndex++;
  }

  const countResult = await query<{ count: string }>(
    `SELECT COUNT(*)::text as count FROM equipment ${whereClause}`,
    params
  );
  const total = parseInt(countResult.rows[0].count, 10);

  const result = await query<EquipmentRow>(
    `SELECT * FROM equipment ${whereClause} ORDER BY created_at DESC LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`,
    [...params, limit, offset]
  );

  return {
    equipment: result.rows.map(mapRowToEquipment),
    total,
  };
};

export const create = async (data: {
  name: string;
  serialNumber: string;
  category: string;
  location: string;
  purchaseDate?: Date;
  warrantyExpiry?: Date;
  specifications?: Record<string, unknown>;
}): Promise<Equipment> => {
  const result = await query<EquipmentRow>(
    `INSERT INTO equipment (name, serial_number, category, location, purchase_date, warranty_expiry, specifications)
     VALUES ($1, $2, $3, $4, $5, $6, $7)
     RETURNING *`,
    [
      data.name,
      data.serialNumber,
      data.category,
      data.location,
      data.purchaseDate || null,
      data.warrantyExpiry || null,
      data.specifications || null,
    ]
  );
  return mapRowToEquipment(result.rows[0]);
};

export const update = async (
  id: string,
  data: {
    name?: string;
    category?: string;
    location?: string;
    status?: EquipmentStatus;
    purchaseDate?: Date;
    warrantyExpiry?: Date;
    lastMaintenanceDate?: Date;
    specifications?: Record<string, unknown>;
  }
): Promise<Equipment | null> => {
  const client = await getClient();
  try {
    const fields: string[] = [];
    const values: (string | Date | EquipmentStatus | Record<string, unknown> | null)[] = [];
    let paramIndex = 1;

    if (data.name !== undefined) {
      fields.push(`name = $${paramIndex}`);
      values.push(data.name);
      paramIndex++;
    }
    if (data.category !== undefined) {
      fields.push(`category = $${paramIndex}`);
      values.push(data.category);
      paramIndex++;
    }
    if (data.location !== undefined) {
      fields.push(`location = $${paramIndex}`);
      values.push(data.location);
      paramIndex++;
    }
    if (data.status !== undefined) {
      fields.push(`status = $${paramIndex}`);
      values.push(data.status);
      paramIndex++;
    }
    if (data.purchaseDate !== undefined) {
      fields.push(`purchase_date = $${paramIndex}`);
      values.push(data.purchaseDate);
      paramIndex++;
    }
    if (data.warrantyExpiry !== undefined) {
      fields.push(`warranty_expiry = $${paramIndex}`);
      values.push(data.warrantyExpiry);
      paramIndex++;
    }
    if (data.lastMaintenanceDate !== undefined) {
      fields.push(`last_maintenance_date = $${paramIndex}`);
      values.push(data.lastMaintenanceDate);
      paramIndex++;
    }
    if (data.specifications !== undefined) {
      fields.push(`specifications = $${paramIndex}`);
      values.push(data.specifications);
      paramIndex++;
    }

    if (fields.length === 0) {
      return findById(id);
    }

    values.push(id);
    const result = await client.query<EquipmentRow>(
      `UPDATE equipment SET ${fields.join(', ')} WHERE id = $${paramIndex} RETURNING *`,
      values
    );
    return result.rows[0] ? mapRowToEquipment(result.rows[0]) : null;
  } finally {
    client.release();
  }
};

export const updateStatusWithClient = async (
  client: PoolClient,
  id: string,
  status: EquipmentStatus
): Promise<void> => {
  await client.query(
    'UPDATE equipment SET status = $1 WHERE id = $2',
    [status, id]
  );
};

export const remove = async (id: string): Promise<boolean> => {
  const result = await query('DELETE FROM equipment WHERE id = $1', [id]);
  return (result.rowCount ?? 0) > 0;
};
