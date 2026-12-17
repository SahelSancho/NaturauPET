import { z } from 'zod';
import { IngredientCategory } from '@prisma/client';

export const ingredientSchema = z.object({
  name: z.string().trim().min(2).max(120),
  category: z.nativeEnum(IngredientCategory),
  unit: z.string().trim().min(1).max(10).default('g'),
  costPerKg: z.coerce.number().nonnegative(),
  active: z.boolean().optional()
});

export const ingredientUpdateSchema = ingredientSchema.partial();

export type IngredientInput = z.infer<typeof ingredientSchema>;
export type IngredientUpdateInput = z.infer<typeof ingredientUpdateSchema>;
