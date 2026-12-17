import { NextFunction, Request, Response } from 'express';
import { Prisma } from '@prisma/client';
import { ZodError } from 'zod';
import { AppError } from '../utils/app-error';
import { env } from '../config/env';

export function notFoundHandler(_req: Request, res: Response): void {
  res.status(404).json({
    error: 'Rota nao encontrada'
  });
}

export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction): void {
  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      error: err.message,
      details: err.details
    });
    return;
  }

  if (err instanceof ZodError) {
    res.status(400).json({
      error: 'Payload invalido',
      details: err.issues
    });
    return;
  }

  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === 'P2002') {
      res.status(409).json({ error: 'Registro duplicado', details: err.meta });
      return;
    }
    if (err.code === 'P2025') {
      res.status(404).json({ error: 'Registro nao encontrado' });
      return;
    }
    if (err.code === 'P2003') {
      res.status(400).json({ error: 'Referencia invalida', details: err.meta });
      return;
    }
  }

  if (err instanceof Error && err.message.startsWith('Data invalida')) {
    res.status(400).json({ error: err.message });
    return;
  }

  console.error(err);
  res.status(500).json({
    error: 'Erro interno do servidor',
    details: env.isDev && err instanceof Error ? err.message : undefined
  });
}
