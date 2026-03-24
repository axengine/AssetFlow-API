import { Request } from 'express';

export const getQueryParam = (req: Request, key: string, defaultValue: string = ''): string => {
  const value = req.query[key];
  if (value === undefined || value === null) {
    return defaultValue;
  }
  if (Array.isArray(value)) {
    return typeof value[0] === 'string' ? value[0] : defaultValue;
  }
  return typeof value === 'string' ? value : defaultValue;
};

export const getQueryParamAsNumber = (req: Request, key: string, defaultValue: number): number => {
  const value = getQueryParam(req, key, defaultValue.toString());
  const parsed = parseInt(value, 10);
  return isNaN(parsed) ? defaultValue : parsed;
};

export const getQueryParamAsEnum = <T extends string>(
  req: Request,
  key: string,
  enumValues: T[]
): T | undefined => {
  const value = getQueryParam(req, key);
  return enumValues.includes(value as T) ? (value as T) : undefined;
};
