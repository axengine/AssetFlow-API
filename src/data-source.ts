import 'reflect-metadata';
import { DataSource } from 'typeorm';
import { config } from './config';
import { User } from './models/user.model';
import { Device } from './models/device.model';
import { WorkOrder } from './models/work-order.model';
import { OperationLog } from './models/operation-log.model';

export const AppDataSource = new DataSource({
  type: 'postgres',
  host: config.database.host,
  port: config.database.port,
  username: config.database.username,
  password: config.database.password,
  database: config.database.database,
  ssl: config.database.ssl,
  synchronize: config.nodeEnv !== 'production',
  logging: config.nodeEnv === 'development',
  entities: [User, Device, WorkOrder, OperationLog],
  migrations: ['src/migrations/**/*.ts'],
  subscribers: [],
});

export const initializeDatabase = async () => {
  try {
    await AppDataSource.initialize();
    console.log('Data Source has been initialized!');
  } catch (err) {
    console.error('Error during Data Source initialization:', err);
    process.exit(1);
  }
};
