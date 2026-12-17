import { OrderStatus, Prisma, RouteShift } from '@prisma/client';
import { prisma } from '../config/prisma';

const orderInclude = {
  client: {
    include: { addresses: true }
  },
  pet: true,
  diet: {
    include: {
      components: { include: { ingredient: true } }
    }
  },
  sale: true
} satisfies Prisma.OrderInclude;

export const orderRepository = {
  findMany(params: { skip: number; take: number; where: Prisma.OrderWhereInput }) {
    return prisma.order.findMany({
      where: params.where,
      skip: params.skip,
      take: params.take,
      include: orderInclude,
      orderBy: [{ productionDate: 'desc' }, { createdAt: 'desc' }]
    });
  },

  count(where: Prisma.OrderWhereInput) {
    return prisma.order.count({ where });
  },

  findById(id: string) {
    return prisma.order.findUnique({ where: { id }, include: orderInclude });
  },

  findByDate(productionDate: Date, statuses?: OrderStatus[]) {
    return prisma.order.findMany({
      where: {
        productionDate,
        ...(statuses ? { status: { in: statuses } } : {})
      },
      include: orderInclude,
      orderBy: [{ routeShift: 'asc' }, { createdAt: 'asc' }]
    });
  },

  findByDateAndShift(productionDate: Date, routeShift?: RouteShift) {
    return prisma.order.findMany({
      where: {
        productionDate,
        ...(routeShift ? { routeShift } : {}),
        status: { not: 'CANCELADO' }
      },
      include: orderInclude,
      orderBy: [{ routeShift: 'asc' }, { client: { name: 'asc' } }]
    });
  },

  findByPeriod(from: Date, to: Date) {
    return prisma.order.findMany({
      where: {
        productionDate: { gte: from, lte: to },
        status: { not: 'CANCELADO' }
      },
      include: orderInclude,
      orderBy: { productionDate: 'asc' }
    });
  },

  create(data: Prisma.OrderUncheckedCreateInput) {
    return prisma.order.create({ data, include: orderInclude });
  },

  update(id: string, data: Prisma.OrderUncheckedUpdateInput) {
    return prisma.order.update({ where: { id }, data, include: orderInclude });
  },

  updateStatus(id: string, status: OrderStatus) {
    return prisma.order.update({ where: { id }, data: { status }, include: orderInclude });
  },

  remove(id: string) {
    return prisma.order.delete({ where: { id } });
  }
};
