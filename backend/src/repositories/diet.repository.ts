import { Prisma } from '@prisma/client';
import { prisma } from '../config/prisma';

const dietInclude = {
  components: {
    include: { ingredient: true }
  }
} satisfies Prisma.DietInclude;

export const dietRepository = {
  findMany() {
    return prisma.diet.findMany({
      include: dietInclude,
      orderBy: [{ type: 'asc' }, { name: 'asc' }]
    });
  },

  findById(id: string) {
    return prisma.diet.findUnique({
      where: { id },
      include: dietInclude
    });
  },

  create(data: Prisma.DietCreateInput) {
    return prisma.diet.create({ data, include: dietInclude });
  },

  update(id: string, data: Prisma.DietUpdateInput) {
    return prisma.diet.update({ where: { id }, data, include: dietInclude });
  },

  replaceComponents(dietId: string, components: { ingredientId: string; grams: number }[]) {
    return prisma.$transaction(async (tx) => {
      await tx.dietComponent.deleteMany({ where: { dietId } });
      return tx.diet.update({
        where: { id: dietId },
        data: {
          components: {
            create: components.map((item) => ({
              ingredientId: item.ingredientId,
              grams: item.grams
            }))
          }
        },
        include: dietInclude
      });
    });
  },

  remove(id: string) {
    return prisma.diet.delete({ where: { id } });
  },

  assignToPet(data: Prisma.PetDietUncheckedCreateInput) {
    return prisma.petDiet.create({
      data,
      include: {
        diet: { include: dietInclude },
        pet: { include: { client: { select: { id: true, name: true } } } }
      }
    });
  },

  listPetDiets(petId?: string) {
    return prisma.petDiet.findMany({
      where: petId ? { petId } : undefined,
      include: {
        diet: { include: dietInclude },
        pet: { include: { client: { select: { id: true, name: true } } } }
      },
      orderBy: { createdAt: 'desc' }
    });
  },

  deactivatePetDiet(id: string) {
    return prisma.petDiet.update({
      where: { id },
      data: { active: false, endDate: new Date() }
    });
  }
};
