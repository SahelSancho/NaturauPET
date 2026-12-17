import { ingredientRepository } from '../repositories/ingredient.repository';
import { IngredientInput, IngredientUpdateInput } from '../schemas/ingredient.schema';
import { NotFoundError } from '../utils/app-error';
import { toNumber } from '../utils/decimal';

function serialize(ingredient: Awaited<ReturnType<typeof ingredientRepository.findById>>) {
  if (!ingredient) return ingredient;
  return { ...ingredient, costPerKg: toNumber(ingredient.costPerKg) };
}

export const ingredientService = {
  async list() {
    const items = await ingredientRepository.findMany();
    return items.map((item) => ({ ...item, costPerKg: toNumber(item.costPerKg) }));
  },

  async getById(id: string) {
    const ingredient = await ingredientRepository.findById(id);
    if (!ingredient) {
      throw new NotFoundError('Insumo');
    }
    return serialize(ingredient);
  },

  async create(input: IngredientInput) {
    const created = await ingredientRepository.create(input);
    return { ...created, costPerKg: toNumber(created.costPerKg) };
  },

  async update(id: string, input: IngredientUpdateInput) {
    const ingredient = await ingredientRepository.findById(id);
    if (!ingredient) {
      throw new NotFoundError('Insumo');
    }
    const updated = await ingredientRepository.update(id, input);
    return { ...updated, costPerKg: toNumber(updated.costPerKg) };
  },

  async remove(id: string) {
    const ingredient = await ingredientRepository.findById(id);
    if (!ingredient) {
      throw new NotFoundError('Insumo');
    }
    return ingredientRepository.remove(id);
  }
};
