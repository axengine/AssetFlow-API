import { QueryResultRow } from 'pg';
import { query } from '../database/connection';
import { User, UserRole } from '../types';

interface UserRow extends QueryResultRow {
  id: string;
  username: string;
  email: string;
  password_hash: string;
  full_name: string;
  role: UserRole;
  phone: string | null;
  department: string | null;
  is_active: boolean;
  created_at: Date;
  updated_at: Date;
}

const mapRowToUser = (row: UserRow): User => ({
  id: row.id,
  username: row.username,
  email: row.email,
  password_hash: row.password_hash,
  full_name: row.full_name,
  role: row.role,
  phone: row.phone || undefined,
  department: row.department || undefined,
  is_active: row.is_active,
  created_at: row.created_at,
  updated_at: row.updated_at,
});

export const findById = async (id: string): Promise<User | null> => {
  const result = await query<UserRow>(
    'SELECT * FROM users WHERE id = $1',
    [id]
  );
  return result.rows[0] ? mapRowToUser(result.rows[0]) : null;
};

export const findByUsername = async (username: string): Promise<User | null> => {
  const result = await query<UserRow>(
    'SELECT * FROM users WHERE username = $1',
    [username]
  );
  return result.rows[0] ? mapRowToUser(result.rows[0]) : null;
};

export const findByEmail = async (email: string): Promise<User | null> => {
  const result = await query<UserRow>(
    'SELECT * FROM users WHERE email = $1',
    [email]
  );
  return result.rows[0] ? mapRowToUser(result.rows[0]) : null;
};

export const findAll = async (
  page: number = 1,
  limit: number = 10,
  role?: UserRole,
  isActive?: boolean
): Promise<{ users: User[]; total: number }> => {
  const offset = (page - 1) * limit;
  let whereClause = 'WHERE 1=1';
  const params: (string | boolean | number)[] = [];
  let paramIndex = 1;

  if (role) {
    whereClause += ` AND role = $${paramIndex}`;
    params.push(role);
    paramIndex++;
  }

  if (isActive !== undefined) {
    whereClause += ` AND is_active = $${paramIndex}`;
    params.push(isActive);
    paramIndex++;
  }

  const countResult = await query<{ count: string }>(
    `SELECT COUNT(*)::text as count FROM users ${whereClause}`,
    params
  );
  const total = parseInt(countResult.rows[0].count, 10);

  const result = await query<UserRow>(
    `SELECT * FROM users ${whereClause} ORDER BY created_at DESC LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`,
    [...params, limit, offset]
  );

  return {
    users: result.rows.map(mapRowToUser),
    total,
  };
};

export const create = async (userData: {
  username: string;
  email: string;
  passwordHash: string;
  fullName: string;
  role?: UserRole;
  phone?: string;
  department?: string;
}): Promise<User> => {
  const result = await query<UserRow>(
    `INSERT INTO users (username, email, password_hash, full_name, role, phone, department)
     VALUES ($1, $2, $3, $4, $5, $6, $7)
     RETURNING *`,
    [
      userData.username,
      userData.email,
      userData.passwordHash,
      userData.fullName,
      userData.role || UserRole.APPLICANT,
      userData.phone || null,
      userData.department || null,
    ]
  );
  return mapRowToUser(result.rows[0]);
};

export const update = async (
  id: string,
  updates: {
    fullName?: string;
    phone?: string;
    department?: string;
    isActive?: boolean;
  }
): Promise<User | null> => {
  const fields: string[] = [];
  const values: (string | boolean)[] = [];
  let paramIndex = 1;

  if (updates.fullName !== undefined) {
    fields.push(`full_name = $${paramIndex}`);
    values.push(updates.fullName);
    paramIndex++;
  }
  if (updates.phone !== undefined) {
    fields.push(`phone = $${paramIndex}`);
    values.push(updates.phone);
    paramIndex++;
  }
  if (updates.department !== undefined) {
    fields.push(`department = $${paramIndex}`);
    values.push(updates.department);
    paramIndex++;
  }
  if (updates.isActive !== undefined) {
    fields.push(`is_active = $${paramIndex}`);
    values.push(updates.isActive);
    paramIndex++;
  }

  if (fields.length === 0) {
    return findById(id);
  }

  values.push(id);
  const result = await query<UserRow>(
    `UPDATE users SET ${fields.join(', ')} WHERE id = $${paramIndex} RETURNING *`,
    values
  );
  return result.rows[0] ? mapRowToUser(result.rows[0]) : null;
};

export const updatePassword = async (
  id: string,
  passwordHash: string
): Promise<boolean> => {
  const result = await query(
    'UPDATE users SET password_hash = $1 WHERE id = $2',
    [passwordHash, id]
  );
  return (result.rowCount ?? 0) > 0;
};

export const updateRole = async (
  id: string,
  role: UserRole
): Promise<User | null> => {
  const result = await query<UserRow>(
    'UPDATE users SET role = $1 WHERE id = $2 RETURNING *',
    [role, id]
  );
  return result.rows[0] ? mapRowToUser(result.rows[0]) : null;
};

export const remove = async (id: string): Promise<boolean> => {
  const result = await query('DELETE FROM users WHERE id = $1', [id]);
  return (result.rowCount ?? 0) > 0;
};

export const findTechnicians = async (): Promise<User[]> => {
  const result = await query<UserRow>(
    "SELECT * FROM users WHERE role = 'technician' AND is_active = true ORDER BY full_name"
  );
  return result.rows.map(mapRowToUser);
};
