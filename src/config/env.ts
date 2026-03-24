import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.string().default('3000'),
  API_PREFIX: z.string().default('/api/v1'),
  
  DATABASE_URL: z.string(),
  
  JWT_SECRET: z.string(),
  JWT_EXPIRES_IN: z.string().default('7d'),
  JWT_REFRESH_SECRET: z.string(),
  JWT_REFRESH_EXPIRES_IN: z.string().default('30d'),
  
  LOG_LEVEL: z.enum(['error', 'warn', 'info', 'http', 'verbose', 'debug', 'silly']).default('info'),
  LOG_DIR: z.string().default('logs'),
  
  RATE_LIMIT_WINDOW_MS: z.string().default('900000'),
  RATE_LIMIT_MAX_REQUESTS: z.string().default('100'),
  
  CORS_ORIGIN: z.string().default('*'),
});

const envParse = envSchema.safeParse(process.env);

if (!envParse.success) {
  console.error('环境变量验证失败:', envParse.error.format());
  process.exit(1);
}

export const env = {
  ...envParse.data,
  PORT: parseInt(envParse.data.PORT, 10),
  RATE_LIMIT_WINDOW_MS: parseInt(envParse.data.RATE_LIMIT_WINDOW_MS, 10),
  RATE_LIMIT_MAX_REQUESTS: parseInt(envParse.data.RATE_LIMIT_MAX_REQUESTS, 10),
};
