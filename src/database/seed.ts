import { PoolClient } from 'pg';
import { query, getClient } from '../database/connection';
import { hashPassword } from '../utils/auth';
import { UserRole } from '../types';

export const seedDatabase = async (): Promise<void> => {
  console.log('Seeding database...');

  const adminExists = await query(
    "SELECT id FROM users WHERE role = 'admin' LIMIT 1"
  );

  if (adminExists.rows.length > 0) {
    console.log('Database already seeded');
    return;
  }

  const client = await getClient();

  try {
    await client.query('BEGIN');

    const adminPassword = await hashPassword('Admin123!');
    const technicianPassword = await hashPassword('Tech123!');
    const applicantPassword = await hashPassword('User123!');

    const adminResult = await client.query(
      `INSERT INTO users (username, email, password_hash, full_name, role, department)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id`,
      ['admin', 'admin@assetflow.com', adminPassword, 'System Admin', UserRole.ADMIN, 'IT Department']
    );
    const adminId = adminResult.rows[0].id;

    const tech1Result = await client.query(
      `INSERT INTO users (username, email, password_hash, full_name, role, department)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id`,
      ['technician1', 'tech1@assetflow.com', technicianPassword, 'John Technician', UserRole.TECHNICIAN, 'Maintenance']
    );
    const tech1Id = tech1Result.rows[0].id;

    const tech2Result = await client.query(
      `INSERT INTO users (username, email, password_hash, full_name, role, department)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id`,
      ['technician2', 'tech2@assetflow.com', technicianPassword, 'Jane Technician', UserRole.TECHNICIAN, 'Maintenance']
    );
    const tech2Id = tech2Result.rows[0].id;

    const applicantResult = await client.query(
      `INSERT INTO users (username, email, password_hash, full_name, role, department)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id`,
      ['applicant1', 'user1@assetflow.com', applicantPassword, 'Bob Applicant', UserRole.APPLICANT, 'Production']
    );
    const applicantId = applicantResult.rows[0].id;

    const equipmentData = [
      {
        name: 'CNC Machine A1',
        serialNumber: 'CNC-001-2024',
        category: 'Manufacturing Equipment',
        location: 'Workshop A - Bay 1',
      },
      {
        name: 'Hydraulic Press B2',
        serialNumber: 'HP-002-2024',
        category: 'Manufacturing Equipment',
        location: 'Workshop A - Bay 2',
      },
      {
        name: 'Industrial Robot C3',
        serialNumber: 'IR-003-2024',
        category: 'Automation Equipment',
        location: 'Assembly Line 1',
      },
      {
        name: 'Air Compressor D4',
        serialNumber: 'AC-004-2024',
        category: 'Utility Equipment',
        location: 'Utility Room',
      },
      {
        name: 'Packaging Machine E5',
        serialNumber: 'PM-005-2024',
        category: 'Packaging Equipment',
        location: 'Packaging Area',
      },
    ];

    const equipmentIds: string[] = [];
    for (const eq of equipmentData) {
      const result = await client.query(
        `INSERT INTO equipment (name, serial_number, category, location)
         VALUES ($1, $2, $3, $4)
         RETURNING id`,
        [eq.name, eq.serialNumber, eq.category, eq.location]
      );
      equipmentIds.push(result.rows[0].id);
    }

    const workOrderData = [
      {
        equipmentId: equipmentIds[0],
        applicantId,
        technicianId: tech1Id,
        title: 'CNC Machine spindle issue',
        description: 'The spindle is making unusual noises during operation. Needs inspection and possible bearing replacement.',
        priority: 'high',
        faultType: 'Mechanical',
        status: 'in_progress',
      },
      {
        equipmentId: equipmentIds[1],
        applicantId,
        technicianId: tech2Id,
        title: 'Hydraulic Press pressure drop',
        description: 'Pressure drops intermittently during operation. Suspected hydraulic leak.',
        priority: 'urgent',
        faultType: 'Hydraulic',
        status: 'assigned',
      },
      {
        equipmentId: equipmentIds[2],
        applicantId,
        title: 'Robot calibration required',
        description: 'Robot arm positioning accuracy has decreased. Requires recalibration.',
        priority: 'medium',
        faultType: 'Calibration',
        status: 'pending',
      },
    ];

    for (const wo of workOrderData) {
      const assignedAt = wo.technicianId ? 'CURRENT_TIMESTAMP' : null;
      const startedAt = wo.status === 'in_progress' ? 'CURRENT_TIMESTAMP' : null;
      
      await client.query(
        `INSERT INTO work_orders 
         (equipment_id, applicant_id, technician_id, title, description, priority, fault_type, status, assigned_at, started_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, ${assignedAt}, ${startedAt})`,
        [
          wo.equipmentId,
          wo.applicantId,
          wo.technicianId || null,
          wo.title,
          wo.description,
          wo.priority,
          wo.faultType,
          wo.status,
        ]
      );
    }

    await client.query('COMMIT');
    console.log('Database seeded successfully');
    console.log('\nTest accounts created:');
    console.log('Admin: admin / Admin123!');
    console.log('Technician 1: technician1 / Tech123!');
    console.log('Technician 2: technician2 / Tech123!');
    console.log('Applicant: applicant1 / User123!');
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
};

if (require.main === module) {
  seedDatabase()
    .then(() => process.exit(0))
    .catch((error) => {
      console.error('Seeding failed:', error);
      process.exit(1);
    });
}
