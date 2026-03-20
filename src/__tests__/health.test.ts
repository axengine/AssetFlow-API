import request from 'supertest';
import app from '../src/server';

describe('Health Check', () => {
  it('should return health status', async () => {
    const response = await request(app).get('/api/health');

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe('AssetFlow API is running');
  });
});

describe('API Root', () => {
  it('should return API information', async () => {
    const response = await request(app).get('/api');

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.version).toBe('1.0.0');
  });
});
