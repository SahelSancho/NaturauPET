import { userRepository } from '../repositories/user.repository';
import { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { UserRole } from '@prisma/client';
import { env } from '../config/env';
import { ForbiddenError, UnauthorizedError } from '../utils/app-error';

interface TokenPayload {
  sub: string;
  email: string;
  role: UserRole;
}

/** Valida o token e consulta o banco: usuário desativado perde o acesso na hora. */
export async function authenticate(req: Request, _res: Response, next: NextFunction): Promise<void> {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) {
    throw new UnauthorizedError('Token JWT ausente');
  }

  const token = header.slice(7);
  let userId: string;
  try {
    const payload = jwt.verify(token, env.jwtSecret, { algorithms: ['HS256'] }) as TokenPayload;
    userId = payload.sub;
  } catch {
    throw new UnauthorizedError('Token JWT invalido ou expirado');
  }

  const user = await userRepository.findById(userId);
  if (!user?.active) {
    throw new UnauthorizedError('Usuario inativo');
  }
  // O papel vem do banco, não do token.
  req.user = { id: user.id, email: user.email, role: user.role };
  next();
}

export function authorize(...roles: UserRole[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      throw new UnauthorizedError();
    }
    if (roles.length > 0 && !roles.includes(req.user.role)) {
      throw new ForbiddenError('Perfil sem permissao para esta operacao');
    }
    next();
  };
}
