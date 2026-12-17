import { UserRole } from '@prisma/client';
import { prisma } from '../config/prisma';

export const userRepository = {
  findByEmail(email: string) {
    return prisma.user.findUnique({ where: { email } });
  },

  findById(id: string) {
    return prisma.user.findUnique({
      where: { id },
      select: { id: true, name: true, email: true, role: true, active: true, createdAt: true }
    });
  },

  create(data: { name: string; email: string; password: string; role?: UserRole }) {
    return prisma.user.create({
      data,
      select: { id: true, name: true, email: true, role: true, active: true, createdAt: true }
    });
  },

  list() {
    return prisma.user.findMany({
      orderBy: { name: 'asc' },
      select: { id: true, name: true, email: true, role: true, active: true, createdAt: true }
    });
  }
};
