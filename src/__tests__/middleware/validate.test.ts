import { validate } from '../middleware/validate';
import { z } from 'zod';
import { Request, Response, NextFunction } from 'express';
import { ValidationError } from '../utils/errors';

describe('Validation Middleware', () => {
  let mockRequest: Partial<Request>;
  let mockResponse: Partial<Response>;
  let mockNext: NextFunction;

  beforeEach(() => {
    mockRequest = {};
    mockResponse = {};
    mockNext = jest.fn();
  });

  it('should pass validation with valid data', () => {
    const schema = z.object({
      name: z.string(),
      age: z.number(),
    });

    mockRequest = {
      body: { name: 'John', age: 30 },
    };

    validate(schema)(mockRequest as Request, mockResponse as Response, mockNext);

    expect(mockNext).toHaveBeenCalledWith();
    expect(mockRequest.body).toEqual({ name: 'John', age: 30 });
  });

  it('should call next with ValidationError for invalid data', () => {
    const schema = z.object({
      email: z.string().email(),
    });

    mockRequest = {
      body: { email: 'invalid-email' },
    };

    validate(schema)(mockRequest as Request, mockResponse as Response, mockNext);

    expect(mockNext).toHaveBeenCalledWith(expect.any(ValidationError));
  });

  it('should validate query parameters', () => {
    const schema = z.object({
      page: z.string().transform(Number),
    });

    mockRequest = {
      query: { page: '1' } as any,
    };

    validate(schema, 'query')(mockRequest as Request, mockResponse as Response, mockNext);

    expect(mockNext).toHaveBeenCalledWith();
  });

  it('should validate params', () => {
    const schema = z.object({
      id: z.string().uuid(),
    });

    mockRequest = {
      params: { id: '123e4567-e89b-12d3-a456-426614174000' },
    };

    validate(schema, 'params')(mockRequest as Request, mockResponse as Response, mockNext);

    expect(mockNext).toHaveBeenCalledWith();
  });
});
