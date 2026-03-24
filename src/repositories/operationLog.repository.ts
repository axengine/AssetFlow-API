import { QueryResultRow } from 'pg';
import { query } from '../database/connection';
import { OperationLog } from '../types';

interface OperationLogRow extends QueryResultRow {
  id: string;
  user_id: string;
  action: string;
  resource_type: string;
  resource_id: string | null;
  details: Record<string, unknown> | null;
  ip_address: string;
  user_agent: string | null;
  created_at: Date;
}

const mapRowToOperationLog = (row: OperationLogRow): OperationLog => ({
  id: row.id,
  user_id: row.user_id,
  action: row.action,
  resource_type: row.resource_type,
  resource_id: row.resource_id || undefined,
  details: row.details || undefined,
  ip_address: row.ip_address,
  user_agent: row.user_agent || undefined,
  created_at: row.created_at,
});

export const create = async (data: {
  userId: string;
  action: string;
  resourceType: string;
  resourceId?: string;
  details?: Record<string, unknown>;
  ipAddress: string;
  userAgent?: string;
}): Promise<OperationLog> => {
  const result = await query<OperationLogRow>(
    `INSERT INTO operation_logs (user_id, action, resource_type, resource_id, details, ip_address, user_agent)
     VALUES ($1, $2, $3, $4, $5, $6, $7)
     RETURNING *`,
    [
      data.userId,
      data.action,
      data.resourceType,
      data.resourceId || null,
      data.details || null,
      data.ipAddress,
      data.userAgent || null,
    ]
  );
  return mapRowToOperationLog(result.rows[0]);
};

export const findByUserId = async (
  userId: string,
  page: number = 1,
  limit: number = 20
): Promise<{ logs: OperationLog[]; total: number }> => {
  const offset = (page - 1) * limit;

  const countResult = await query<{ count: string }>(
    'SELECT COUNT(*)::text as count FROM operation_logs WHERE user_id = $1',
    [userId]
  );
  const total = parseInt(countResult.rows[0].count, 10);

  const result = await query<OperationLogRow>(
    `SELECT * FROM operation_logs WHERE user_id = $1 ORDER BY created_at DESC LIMIT $2 OFFSET $3`,
    [userId, limit, offset]
  );

  return {
    logs: result.rows.map(mapRowToOperationLog),
    total,
  };
};

export const findAll = async (
  page: number = 1,
  limit: number = 20,
  filters?: {
    userId?: string;
    action?: string;
    resourceType?: string;
  }
): Promise<{ logs: OperationLog[]; total: number }> => {
  const offset = (page - 1) * limit;
  let whereClause = 'WHERE 1=1';
  const params: (string | number)[] = [];
  let paramIndex = 1;

  if (filters?.userId) {
    whereClause += ` AND user_id = $${paramIndex}`;
    params.push(filters.userId);
    paramIndex++;
  }
  if (filters?.action) {
    whereClause += ` AND action ILIKE $${paramIndex}`;
    params.push(`%${filters.action}%`);
    paramIndex++;
  }
  if (filters?.resourceType) {
    whereClause += ` AND resource_type = $${paramIndex}`;
    params.push(filters.resourceType);
    paramIndex++;
  }

  const countResult = await query<{ count: string }>(
    `SELECT COUNT(*)::text as count FROM operation_logs ${whereClause}`,
    params
  );
  const total = parseInt(countResult.rows[0].count, 10);

  const result = await query<OperationLogRow>(
    `SELECT * FROM operation_logs ${whereClause} ORDER BY created_at DESC LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`,
    [...params, limit, offset]
  );

  return {
    logs: result.rows.map(mapRowToOperationLog),
    total,
  };
};
