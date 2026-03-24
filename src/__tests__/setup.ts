import { config } from 'dotenv';

config({ path: '.env.test' });

jest.mock('../database/connection', () => ({
  query: jest.fn(),
  getClient: jest.fn(),
  transaction: jest.fn(),
  closePool: jest.fn(),
}));

jest.setTimeout(30000);
