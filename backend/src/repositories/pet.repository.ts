import { Prisma } from '@prisma/client';
import { prisma } from '../config/prisma';

const petInclude = {
  client: { select: { id: true, name: true, document: true, phone: true, type: true } },
  diets: {
    where: { active: true },
    include: { diet: { select: { id: true, name: true, type: true } } }
  }
} satisfies Prisma.PetInclude;

export const petRepository = {
  findMany(params: { skip: number; take: number; where: Prisma.PetWhereInput }) {
    return prisma.pet.findMany({
      where: params.where,
      skip: params.skip,
      take: params.take,
      include: petInclude,
      orderBy: { name: 'asc' }
    });
  },

  count(where: Prisma.PetWhereInput) {
    return prisma.pet.count({ where });
  },

  findById(id: string) {
    return prisma.pet.findUnique({
      where: { id },
      include: petInclude
    });
  },

  create(data: Prisma.PetCreateInput) {
    return prisma.pet.create({ data, include: petInclude });
  },

  update(id: string, data: Prisma.PetUpdateInput) {
    return prisma.pet.update({ where: { id }, data, include: petInclude });
  },

  remove(id: string) {
    return prisma.pet.delete({ where: { id } });
  },

  ordersByPet(petId: string) {
    return prisma.order.findMany({
      where: { petId },
      include: {
        diet: { select: { id: true, name: true, type: true } },
        client: { select: { id: true, name: true } },
        sale: true
      },
      orderBy: { productionDate: 'desc' }
    });
  },

  salesByPet(petId: string) {
    return prisma.sale.findMany({
      where: { order: { petId } },
      include: {
        order: {
          select: {
            id: true,
            productionDate: true,
            gramsPerPortion: true,
            portionsCount: true,
            diet: { select: { name: true, type: true } }
          }
        }
      },
      orderBy: { saleDate: 'desc' }
    });
  }
};
