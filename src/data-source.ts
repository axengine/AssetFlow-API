import 'reflect-metadata';
import { DataSource } from 'typeorm';
import { env } from './config/env';

const entityPath = env.NODE_ENV === 'production'
  ? `${__dirname}/models/**/*.js`
  : `${__dirname}/models/**/*.{ts,js}`;

const sslConfig = env.DB_SSL
  ? { rejectUnauthorized: false }
  : false;

export const AppDataSource = new DataSource({
  type: 'postgres',
  host: env.DB_HOST,
  port: env.DB_PORT,
  username: env.DB_USERNAME,
  password: env.DB_PASSWORD,
  database: env.DB_NAME,
  ssl: sslConfig,
  synchronize: env.NODE_ENV === 'development',
  logging: env.NODE_ENV === 'development',
  entities: [entityPath],
  migrations: [`${__dirname}/migrations/**/*.{ts,js}`],
  subscribers: [],
});