import { config } from 'dotenv';

config();

const parseExpiresInSeconds = (value: string): number => {
  if (value.endsWith('h')) {
    return parseInt(value, 10) * 3600;
  }
  if (value.endsWith('d')) {
    return parseInt(value, 10) * 86400;
  }
  if (value.endsWith('m')) {
    return parseInt(value, 10) * 60;
  }
  return parseInt(value, 10) || 86400;
};

export default {
  port: process.env.PORT || 3000,
  nodeEnv: process.env.NODE_ENV || 'development',
  database: {
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432', 10),
    name: process.env.DB_NAME || 'assetflow',
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || 'postgres',
    maxConnections: parseInt(process.env.DB_MAX_CONNECTIONS || '20', 10),
  },
  jwt: {
    secret: process.env.JWT_SECRET || 'your-super-secret-key-change-in-production',
    expiresIn: parseExpiresInSeconds(process.env.JWT_EXPIRES_IN || '24h'),
  },
  rateLimit: {
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000', 10),
    maxRequests: parseInt(process.env.RATE_LIMIT_MAX || '100', 10),
  },
  log: {
    level: process.env.LOG_LEVEL || 'info',
  },
};
