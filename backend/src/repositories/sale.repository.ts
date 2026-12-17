import { Prisma } from '@prisma/client';
import { prisma } from '../config/prisma';

const saleInclude = {
  client: { select: { id: true, name: true, document: true } },
  order: {
    include: {
      pet: { select: { id: true, name: true } },
      diet: { select: { id: true, name: true, type: true } }
    }
  }
} satisfies Prisma.SaleInclude;

export const saleRepository = {
  findMany(params: { skip: number; take: number; where: Prisma.SaleWhereInput }) {
    return prisma.sale.findMany({
      where: params.where,
      skip: params.skip,
      take: params.take,
      include: saleInclude,
      orderBy: { saleDate: 'desc' }
    });
  },

  count(where: Prisma.SaleWhereInput) {
    return prisma.sale.count({ where });
  },

  findById(id: string) {
    return prisma.sale.findUnique({ where: { id }, include: saleInclude });
  },

  findByPeriod(from: Date, to: Date) {
    return prisma.sale.findMany({
      where: { saleDate: { gte: from, lte: to } },
      include: saleInclude,
      orderBy: { saleDate: 'asc' }
    });
  },

  create(data: Prisma.SaleUncheckedCreateInput) {
    return prisma.sale.create({ data, include: saleInclude });
  },

  update(id: string, data: Prisma.SaleUncheckedUpdateInput) {
    return prisma.sale.update({ where: { id }, data, include: saleInclude });
  },

  remove(id: string) {
    return prisma.sale.delete({ where: { id } });
  }
};
