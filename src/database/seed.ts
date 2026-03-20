import bcrypt from 'bcryptjs';
import { query } from './connection';
import { UserRole } from '../types';
import { logger } from '../utils/logger';

export const seedDatabase = async (): Promise<void> => {
  try {
    logger.info('Seeding database...');

    const existingAdmin = await query(
      'SELECT id FROM users WHERE role = $1 LIMIT 1',
      [UserRole.ADMIN]
    );

    if (existingAdmin.rows.length > 0) {
      logger.info('Database already seeded, skipping...');
      return;
    }

    const hashedPassword = await bcrypt.hash('admin123', 10);

    await query(
      `INSERT INTO users (username, email, password, role) VALUES 
        ($1, $2, $3, $4),
        ($5, $6, $7, $8),
        ($9, $10, $11, $12)`,
      [
        'admin',
        'admin@assetflow.com',
        hashedPassword,
        UserRole.ADMIN,
        'technician1',
        'tech1@assetflow.com',
        hashedPassword,
        UserRole.TECHNICIAN,
        'applicant1',
        'applicant1@assetflow.com',
        hashedPassword,
        UserRole.APPLICANT,
      ]
    );
    logger.info('Created default users (admin, technician1, applicant1) with password: admin123');

    await query(
      `INSERT INTO devices (name, serial_number, location, status, description) VALUES 
        ($1, $2, $3, $4, $5),
        ($6, $7, $8, $9, $10),
        ($11, $12, $13, $14, $15)`,
      [
        'CNC Machine A1',
        'CNC-A1-001',
        'Workshop Building A - Floor 1',
        'normal',
        'Main CNC machine for precision parts',
        'Hydraulic Press B2',
        'HP-B2-002',
        'Workshop Building B - Floor 2',
        'normal',
        'Industrial hydraulic press for forming operations',
        'Conveyor System C1',
        'CONV-C1-003',
        'Assembly Line C',
        'normal',
        'Main assembly line conveyor system',
      ]
    );
    logger.info('Created sample devices');

    logger.info('Database seeding completed successfully');
  } catch (error) {
    logger.error('Seeding failed', error);
    throw error;
  }
};
