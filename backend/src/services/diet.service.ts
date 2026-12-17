import { DietType, OrderStatus } from '@prisma/client';
import { dietRepository } from '../repositories/diet.repository';
import { ingredientRepository } from '../repositories/ingredient.repository';
import { orderRepository } from '../repositories/order.repository';
import { petRepository } from '../repositories/pet.repository';
import { DietInput, DietUpdateInput, PetDietInput } from '../schemas/diet.schema';
import { AppError, NotFoundError } from '../utils/app-error';
import { parseDateOnly } from '../utils/dates';
import { gramsToKg, round, toNumber } from '../utils/decimal';

const EMPTY_CATEGORIES = {
  PROTEINA: 0,
  CARBOIDRATO: 0,
  LEGUME: 0,
  VISCERA: 0
};

function serializeDiet<T extends { components: Array<{ grams: unknown; ingredient: { costPerKg: unknown } }> }>(
  diet: T
) {
  return {
    ...diet,
    components: diet.components.map((component) => ({
      ...component,
      grams: toNumber(component.grams as number),
      ingredient: {
        ...component.ingredient,
        costPerKg: toNumber(component.ingredient.costPerKg as number)
      }
    })),
    totalGrams: round(
      diet.components.reduce((sum, component) => sum + toNumber(component.grams as number), 0)
    )
  };
}

export const dietService = {
  async list() {
    const diets = await dietRepository.findMany();
    return diets.map(serializeDiet);
  },

  async getById(id: string) {
    const diet = await dietRepository.findById(id);
    if (!diet) {
      throw new NotFoundError('Dieta');
    }
    return serializeDiet(diet);
  },

  async create(input: DietInput) {
    const ingredients = await ingredientRepository.findByIds(input.components.map((c) => c.ingredientId));
    if (ingredients.length !== input.components.length) {
      throw new AppError(400, 'Um ou mais insumos nao existem');
    }

    const created = await dietRepository.create({
      name: input.name,
      type: input.type,
      description: input.description,
      instructions: input.instructions,
      active: input.active ?? true,
      components: {
        create: input.components.map((component) => ({
          ingredientId: component.ingredientId,
          grams: component.grams
        }))
      }
    });

    return serializeDiet(created);
  },

  async update(id: string, input: DietUpdateInput) {
    const diet = await dietRepository.findById(id);
    if (!diet) {
      throw new NotFoundError('Dieta');
    }

    if (input.components) {
      const ingredients = await ingredientRepository.findByIds(input.components.map((c) => c.ingredientId));
      if (ingredients.length !== input.components.length) {
        throw new AppError(400, 'Um ou mais insumos nao existem');
      }
      await dietRepository.replaceComponents(id, input.components);
    }

    const updated = await dietRepository.update(id, {
      name: input.name,
      type: input.type,
      description: input.description,
      instructions: input.instructions,
      active: input.active
    });

    return serializeDiet(updated);
  },

  async remove(id: string) {
    const diet = await dietRepository.findById(id);
    if (!diet) {
      throw new NotFoundError('Dieta');
    }
    return dietRepository.remove(id);
  },

  async assignToPet(input: PetDietInput) {
    const [pet, diet] = await Promise.all([
      petRepository.findById(input.petId),
      dietRepository.findById(input.dietId)
    ]);
    if (!pet) throw new NotFoundError('Pet');
    if (!diet) throw new NotFoundError('Dieta');

    const assigned = await dietRepository.assignToPet({
      petId: input.petId,
      dietId: input.dietId,
      dailyGrams: input.dailyGrams,
      portionsPerDay: input.portionsPerDay,
      startDate: parseDateOnly(input.startDate),
      endDate: input.endDate ? parseDateOnly(input.endDate) : null,
      active: true
    });

    return {
      ...assigned,
      dailyGrams: toNumber(assigned.dailyGrams),
      diet: serializeDiet(assigned.diet)
    };
  },

  async listPetDiets(petId?: string) {
    const items = await dietRepository.listPetDiets(petId);
    return items.map((item) => ({
      ...item,
      dailyGrams: toNumber(item.dailyGrams),
      diet: serializeDiet(item.diet)
    }));
  },

  async deactivatePetDiet(id: string) {
    return dietRepository.deactivatePetDiet(id);
  },

  async productionSheet(dateStr: string) {
    const productionDate = parseDateOnly(dateStr);
    const orders = await orderRepository.findByDate(productionDate, [
      OrderStatus.PENDENTE,
      OrderStatus.EM_PRODUCAO,
      OrderStatus.CONCLUIDO
    ]);

    const groups: Record<DietType, typeof orders> = {
      COMUM: [],
      PERSONALIZADA: []
    };

    for (const order of orders) {
      groups[order.diet.type].push(order);
    }

    const mapGroup = (type: DietType) => {
      const byDiet = new Map<
        string,
        {
          dietId: string;
          dietName: string;
          type: DietType;
          instructions: string | null;
          portions: number;
          totalGrams: number;
          categories: typeof EMPTY_CATEGORIES;
          lines: Array<{
            orderId: string;
            petName: string;
            tutorName: string;
            gramsPerPortion: number;
            portionsCount: number;
            totalGrams: number;
            routeShift: string;
            notes: string | null;
          }>;
        }
      >();

      for (const order of groups[type]) {
        const totalGrams = toNumber(order.gramsPerPortion) * order.portionsCount;
        const recipeGrams = order.diet.components.reduce((sum, c) => sum + toNumber(c.grams), 0) || 1;
        const scale = totalGrams / recipeGrams;
        const current = byDiet.get(order.dietId) ?? {
          dietId: order.dietId,
          dietName: order.diet.name,
          type: order.diet.type,
          instructions: order.diet.instructions,
          portions: 0,
          totalGrams: 0,
          categories: { ...EMPTY_CATEGORIES },
          lines: []
        };

        current.portions += order.portionsCount;
        current.totalGrams += totalGrams;
        for (const component of order.diet.components) {
          current.categories[component.ingredient.category] += toNumber(component.grams) * scale;
        }
        current.lines.push({
          orderId: order.id,
          petName: order.pet.name,
          tutorName: order.client.name,
          gramsPerPortion: toNumber(order.gramsPerPortion),
          portionsCount: order.portionsCount,
          totalGrams: round(totalGrams),
          routeShift: order.routeShift,
          notes: order.notes
        });
        byDiet.set(order.dietId, current);
      }

      return Array.from(byDiet.values()).map((item) => ({
        ...item,
        totalGrams: round(item.totalGrams),
        totalKg: gramsToKg(item.totalGrams),
        categories: {
          PROTEINA: { grams: round(item.categories.PROTEINA), kg: gramsToKg(item.categories.PROTEINA) },
          CARBOIDRATO: { grams: round(item.categories.CARBOIDRATO), kg: gramsToKg(item.categories.CARBOIDRATO) },
          LEGUME: { grams: round(item.categories.LEGUME), kg: gramsToKg(item.categories.LEGUME) },
          VISCERA: { grams: round(item.categories.VISCERA), kg: gramsToKg(item.categories.VISCERA) }
        }
      }));
    };

    return {
      productionDate: dateStr,
      totals: {
        orders: orders.length,
        comuns: groups.COMUM.length,
        personalizadas: groups.PERSONALIZADA.length
      },
      comuns: mapGroup(DietType.COMUM),
      personalizadas: mapGroup(DietType.PERSONALIZADA)
    };
  }
};
