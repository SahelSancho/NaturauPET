import bcrypt from 'bcryptjs';
import jwt, { SignOptions } from 'jsonwebtoken';
import { UserRole } from '@prisma/client';
import { env } from '../config/env';
import { userRepository } from '../repositories/user.repository';
import { AppError, ConflictError, UnauthorizedError } from '../utils/app-error';
import { LoginInput, RegisterInput } from '../schemas/auth.schema';

function signToken(payload: { id: string; email: string; role: UserRole }): string {
  return jwt.sign(
    { sub: payload.id, email: payload.email, role: payload.role },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn } as SignOptions
  );
}

export const authService = {
  async register(input: RegisterInput) {
    const existing = await userRepository.findByEmail(input.email);
    if (existing) {
      throw new ConflictError('E-mail ja cadastrado');
    }

    const role = input.role ?? UserRole.OPERATOR;

    const password = await bcrypt.hash(input.password, env.bcryptSaltRounds);
    const user = await userRepository.create({
      name: input.name,
      email: input.email,
      password,
      role
    });

    const token = signToken({ id: user.id, email: user.email, role: user.role });
    return { user, token };
  },

  async login(input: LoginInput) {
    const user = await userRepository.findByEmail(input.email);
    if (!user || !user.active) {
      throw new UnauthorizedError('Credenciais invalidas');
    }

    const valid = await bcrypt.compare(input.password, user.password);
    if (!valid) {
      throw new UnauthorizedError('Credenciais invalidas');
    }

    const token = signToken({ id: user.id, email: user.email, role: user.role });
    return {
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        active: user.active,
        createdAt: user.createdAt
      },
      token
    };
  },

  async me(userId: string) {
    const user = await userRepository.findById(userId);
    if (!user) {
      throw new AppError(401, 'Usuario nao encontrado');
    }
    return user;
  },

  listUsers() {
    return userRepository.list();
  }
};
