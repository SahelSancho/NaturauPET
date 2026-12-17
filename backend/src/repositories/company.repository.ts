import { Prisma } from '@prisma/client';
import { prisma } from '../config/prisma';

export const companyRepository = {
  findFirst() {
    return prisma.company.findFirst({ orderBy: { createdAt: 'asc' } });
  },

  findById(id: string) {
    return prisma.company.findUnique({ where: { id } });
  },

  create(data: Prisma.CompanyCreateInput) {
    return prisma.company.create({ data });
  },

  update(id: string, data: Prisma.CompanyUpdateInput) {
    return prisma.company.update({ where: { id }, data });
  },

  remove(id: string) {
    return prisma.company.delete({ where: { id } });
  }
};
