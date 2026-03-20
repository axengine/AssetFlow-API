import supertest from 'supertest';
import app from '../../app';
import { UserRole } from '../../types';

export const request = supertest(app);

export const createTestUser = async (
  email: string,
  password: string,
  name: string,
  role: UserRole = UserRole.APPLICANT
) => {
  const response = await request.post('/api/auth/register').send({
    email,
    password,
    name,
    role,
  });
  return response.body.data;
};

export const loginTestUser = async (email: string, password: string) => {
  const response = await request.post('/api/auth/login').send({
    email,
    password,
  });
  return response.body.data;
};

export const createTestDevice = async (
  token: string,
  deviceCode: string,
  name: string
) => {
  const response = await request
    .post('/api/devices')
    .set('Authorization', `Bearer ${token}`)
    .send({
      deviceCode,
      name,
    });
  return response.body.data.device;
};

export const createTestWorkOrder = async (
  token: string,
  title: string,
  description: string,
  deviceId: string
) => {
  const response = await request
    .post('/api/work-orders')
    .set('Authorization', `Bearer ${token}`)
    .send({
      title,
      description,
      deviceId,
    });
  return response.body.data.workOrder;
};
