import { query } from '../database/connection';
import { User, UserRole } from '../types';
import { NotFoundError, ConflictError, DatabaseError } from '../utils/errors';

export interface CreateUserInput {
  username: string;
  email: string;
  password: string;
  role?: UserRole;
}

export interface UpdateUserInput {
  email?: string;
  password?: string;
}

export class UserRepository {
  async create(input: CreateUserInput): Promise<User> {
    try {
      const result = await query<User>(
        `INSERT INTO users (username, email, password, role) 
         VALUES ($1, $2, $3, $4) 
         RETURNING *`,
        [input.username, input.email, input.password, input.role || UserRole.APPLICANT]
      );

      return result.rows[0];
    } catch (error: unknown) {
      const pgError = error as { code?: string; constraint?: string };
      if (pgError.code === '23505') {
        if (pgError.constraint?.includes('username')) {
          throw new ConflictError('Username already exists');
        }
        if (pgError.constraint?.includes('email')) {
          throw new ConflictError('Email already exists');
        }
      }
      throw new DatabaseError('Failed to create user');
    }
  }

  async findById(id: string): Promise<User | null> {
    const result = await query<User>('SELECT * FROM users WHERE id = $1', [id]);
    return result.rows[0] || null;
  }

  async findByUsername(username: string): Promise<User | null> {
    const result = await query<User>('SELECT * FROM users WHERE username = $1', [username]);
    return result.rows[0] || null;
  }

  async findByEmail(email: string): Promise<User | null> {
    const result = await query<User>('SELECT * FROM users WHERE email = $1', [email]);
    return result.rows[0] || null;
  }

  async findAll(
    page: number = 1,
    limit: number = 10,
    role?: UserRole
  ): Promise<{ users: User[]; total: number }> {
    let whereClause = '';
    const params: unknown[] = [];
    
    if (role) {
      whereClause = 'WHERE role = $1';
      params.push(role);
    }

    const countResult = await query<{ count: string }>(
      `SELECT COUNT(*) FROM users ${whereClause}`,
      params
    );
    const total = parseInt(countResult.rows[0].count, 10);

    const offset = (page - 1) * limit;
    const result = await query<User>(
      `SELECT * FROM users ${whereClause} 
       ORDER BY created_at DESC 
       LIMIT $${params.length + 1} OFFSET $${params.length + 2}`,
      [...params, limit, offset]
    );

    return { users: result.rows, total };
  }

  async update(id: string, input: UpdateUserInput): Promise<User> {
    const updates: string[] = [];
    const values: unknown[] = [];
    let paramIndex = 1;

    if (input.email) {
      updates.push(`email = $${paramIndex++}`);
      values.push(input.email);
    }

    if (input.password) {
      updates.push(`password = $${paramIndex++}`);
      values.push(input.password);
    }

    if (updates.length === 0) {
      const user = await this.findById(id);
      if (!user) {
        throw new NotFoundError('User');
      }
      return user;
    }

    values.push(id);

    try {
      const result = await query<User>(
        `UPDATE users SET ${updates.join(', ')} 
         WHERE id = $${paramIndex} 
         RETURNING *`,
        values
      );

      if (result.rows.length === 0) {
        throw new NotFoundError('User');
      }

      return result.rows[0];
    } catch (error: unknown) {
      const pgError = error as { code?: string; constraint?: string };
      if (pgError.code === '23505' && pgError.constraint?.includes('email')) {
        throw new ConflictError('Email already exists');
      }
      throw new DatabaseError('Failed to update user');
    }
  }

  async delete(id: string): Promise<void> {
    const result = await query('DELETE FROM users WHERE id = $1', [id]);
    
    if (result.rowCount === 0) {
      throw new NotFoundError('User');
    }
  }

  async findByRole(role: UserRole): Promise<User[]> {
    const result = await query<User>(
      'SELECT * FROM users WHERE role = $1 ORDER BY created_at DESC',
      [role]
    );
    return result.rows;
  }
}
