import { Request } from 'express';
import { AppError } from './app-error';

export function param(req: Request, key: string): string {
  const value = req.params[key];
  if (typeof value !== 'string') {
    throw new AppError(400, `Parametro ${key} invalido`);
  }
  return value;
}

export function queryString(req: Request, key: string): string | undefined {
  const value = req.query[key];
  if (value === undefined) {
    return undefined;
  }
  if (typeof value !== 'string') {
    throw new AppError(400, `Query ${key} invalida`);
  }
  return value;
}
