import { Request } from 'express';
import { getQueryParam, getQueryParamAsNumber, getQueryParamAsEnum } from '../utils/query';

describe('Query Utils', () => {
  describe('getQueryParam', () => {
    it('should return default value when param is undefined', () => {
      const req = { query: {} } as Request;
      
      const result = getQueryParam(req, 'page', '1');
      
      expect(result).toBe('1');
    });

    it('should return string value from query', () => {
      const req = { query: { page: '2' } } as unknown as Request;
      
      const result = getQueryParam(req, 'page', '1');
      
      expect(result).toBe('2');
    });

    it('should return first element when value is array', () => {
      const req = { query: { page: ['3', '4'] } } as unknown as Request;
      
      const result = getQueryParam(req, 'page', '1');
      
      expect(result).toBe('3');
    });
  });

  describe('getQueryParamAsNumber', () => {
    it('should return number from query param', () => {
      const req = { query: { limit: '20' } } as unknown as Request;
      
      const result = getQueryParamAsNumber(req, 'limit', 10);
      
      expect(result).toBe(20);
    });

    it('should return default when param is not a number', () => {
      const req = { query: { limit: 'abc' } } as unknown as Request;
      
      const result = getQueryParamAsNumber(req, 'limit', 10);
      
      expect(result).toBe(10);
    });

    it('should return default when param is undefined', () => {
      const req = { query: {} } as Request;
      
      const result = getQueryParamAsNumber(req, 'limit', 10);
      
      expect(result).toBe(10);
    });
  });

  describe('getQueryParamAsEnum', () => {
    enum TestEnum {
      A = 'a',
      B = 'b',
      C = 'c',
    }

    it('should return enum value when valid', () => {
      const req = { query: { status: 'a' } } as unknown as Request;
      
      const result = getQueryParamAsEnum(req, 'status', Object.values(TestEnum));
      
      expect(result).toBe(TestEnum.A);
    });

    it('should return undefined when value not in enum', () => {
      const req = { query: { status: 'invalid' } } as unknown as Request;
      
      const result = getQueryParamAsEnum(req, 'status', Object.values(TestEnum));
      
      expect(result).toBeUndefined();
    });

    it('should return undefined when param is undefined', () => {
      const req = { query: {} } as Request;
      
      const result = getQueryParamAsEnum(req, 'status', Object.values(TestEnum));
      
      expect(result).toBeUndefined();
    });
  });
});
