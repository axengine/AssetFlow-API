import { query } from '../database/connection';
import { Device, DeviceStatus } from '../types';
import { NotFoundError, ConflictError, DatabaseError } from '../utils/errors';

export interface CreateDeviceInput {
  name: string;
  serial_number: string;
  location: string;
  description?: string;
}

export interface UpdateDeviceInput {
  name?: string;
  location?: string;
  status?: DeviceStatus;
  description?: string;
}

export interface DeviceQueryOptions {
  page?: number;
  limit?: number;
  status?: DeviceStatus;
  location?: string;
  search?: string;
}

export class DeviceRepository {
  async create(input: CreateDeviceInput): Promise<Device> {
    try {
      const result = await query<Device>(
        `INSERT INTO devices (name, serial_number, location, description) 
         VALUES ($1, $2, $3, $4) 
         RETURNING *`,
        [input.name, input.serial_number, input.location, input.description || null]
      );

      return result.rows[0];
    } catch (error: unknown) {
      const pgError = error as { code?: string };
      if (pgError.code === '23505') {
        throw new ConflictError('Device with this serial number already exists');
      }
      throw new DatabaseError('Failed to create device');
    }
  }

  async findById(id: string): Promise<Device | null> {
    const result = await query<Device>('SELECT * FROM devices WHERE id = $1', [id]);
    return result.rows[0] || null;
  }

  async findBySerialNumber(serialNumber: string): Promise<Device | null> {
    const result = await query<Device>(
      'SELECT * FROM devices WHERE serial_number = $1',
      [serialNumber]
    );
    return result.rows[0] || null;
  }

  async findAll(options: DeviceQueryOptions): Promise<{ devices: Device[]; total: number }> {
    const { page = 1, limit = 10, status, location, search } = options;

    const conditions: string[] = [];
    const params: unknown[] = [];
    let paramIndex = 1;

    if (status) {
      conditions.push(`status = $${paramIndex++}`);
      params.push(status);
    }

    if (location) {
      conditions.push(`location ILIKE $${paramIndex++}`);
      params.push(`%${location}%`);
    }

    if (search) {
      conditions.push(`(name ILIKE $${paramIndex} OR serial_number ILIKE $${paramIndex})`);
      params.push(`%${search}%`);
      paramIndex++;
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    const countResult = await query<{ count: string }>(
      `SELECT COUNT(*) FROM devices ${whereClause}`,
      params
    );
    const total = parseInt(countResult.rows[0].count, 10);

    const offset = (page - 1) * limit;
    const result = await query<Device>(
      `SELECT * FROM devices ${whereClause} 
       ORDER BY created_at DESC 
       LIMIT $${paramIndex++} OFFSET $${paramIndex}`,
      [...params, limit, offset]
    );

    return { devices: result.rows, total };
  }

  async update(id: string, input: UpdateDeviceInput): Promise<Device> {
    const updates: string[] = [];
    const values: unknown[] = [];
    let paramIndex = 1;

    if (input.name) {
      updates.push(`name = $${paramIndex++}`);
      values.push(input.name);
    }

    if (input.location) {
      updates.push(`location = $${paramIndex++}`);
      values.push(input.location);
    }

    if (input.status) {
      updates.push(`status = $${paramIndex++}`);
      values.push(input.status);
    }

    if (input.description !== undefined) {
      updates.push(`description = $${paramIndex++}`);
      values.push(input.description);
    }

    if (updates.length === 0) {
      const device = await this.findById(id);
      if (!device) {
        throw new NotFoundError('Device');
      }
      return device;
    }

    values.push(id);

    const result = await query<Device>(
      `UPDATE devices SET ${updates.join(', ')} 
       WHERE id = $${paramIndex} 
       RETURNING *`,
      values
    );

    if (result.rows.length === 0) {
      throw new NotFoundError('Device');
    }

    return result.rows[0];
  }

  async delete(id: string): Promise<void> {
    const result = await query('DELETE FROM devices WHERE id = $1', [id]);

    if (result.rowCount === 0) {
      throw new NotFoundError('Device');
    }
  }

  async updateStatus(id: string, status: DeviceStatus): Promise<Device> {
    const result = await query<Device>(
      'UPDATE devices SET status = $1 WHERE id = $2 RETURNING *',
      [status, id]
    );

    if (result.rows.length === 0) {
      throw new NotFoundError('Device');
    }

    return result.rows[0];
  }
}
