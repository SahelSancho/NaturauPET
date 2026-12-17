import { Prisma } from '@prisma/client';
import { prisma } from '../config/prisma';

const clientInclude = {
  addresses: true,
  pets: { where: { active: true }, select: { id: true, name: true, species: true, breed: true } }
} satisfies Prisma.ClientInclude;

export const clientRepository = {
  findMany(params: {
    skip: number;
    take: number;
    where: Prisma.ClientWhereInput;
  }) {
    return prisma.client.findMany({
      where: params.where,
      skip: params.skip,
      take: params.take,
      include: clientInclude,
      orderBy: { name: 'asc' }
    });
  },

  count(where: Prisma.ClientWhereInput) {
    return prisma.client.count({ where });
  },

  findById(id: string) {
    return prisma.client.findUnique({
      where: { id },
      include: {
        addresses: true,
        pets: true
      }
    });
  },

  findByDocument(document: string) {
    return prisma.client.findUnique({ where: { document } });
  },

  create(data: Prisma.ClientCreateInput) {
    return prisma.client.create({
      data,
      include: clientInclude
    });
  },

  update(id: string, data: Prisma.ClientUpdateInput) {
    return prisma.client.update({
      where: { id },
      data,
      include: clientInclude
    });
  },

  replaceAddresses(clientId: string, addresses: Prisma.AddressCreateWithoutClientInput[]) {
    return prisma.$transaction([
      prisma.address.deleteMany({ where: { clientId } }),
      prisma.client.update({
        where: { id: clientId },
        data: { addresses: { create: addresses } },
        include: clientInclude
      })
    ]);
  },

  remove(id: string) {
    return prisma.client.delete({ where: { id } });
  }
};
