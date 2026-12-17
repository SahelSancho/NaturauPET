import { Prisma } from '@prisma/client';
import { prisma } from '../config/prisma';

export const ingredientRepository = {
  findMany() {
    return prisma.ingredient.findMany({ orderBy: [{ category: 'asc' }, { name: 'asc' }] });
  },

  findById(id: string) {
    return prisma.ingredient.findUnique({ where: { id } });
  },

  findByIds(ids: string[]) {
    return prisma.ingredient.findMany({ where: { id: { in: ids } } });
  },

  create(data: Prisma.IngredientCreateInput) {
    return prisma.ingredient.create({ data });
  },

  update(id: string, data: Prisma.IngredientUpdateInput) {
    return prisma.ingredient.update({ where: { id }, data });
  },

  remove(id: string) {
    return prisma.ingredient.delete({ where: { id } });
  }
};
