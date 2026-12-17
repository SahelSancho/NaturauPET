import { z } from 'zod';
import { DietType } from '@prisma/client';

export const dietComponentSchema = z.object({
  ingredientId: z.string().uuid(),
  grams: z.coerce.number().positive()
});

export const dietSchema = z.object({
  name: z.string().trim().min(2).max(120),
  type: z.nativeEnum(DietType),
  description: z.string().trim().max(500).optional().nullable(),
  instructions: z.string().trim().max(2000).optional().nullable(),
  active: z.boolean().optional(),
  components: z.array(dietComponentSchema).min(1)
});

export const dietUpdateSchema = dietSchema.partial().extend({
  components: z.array(dietComponentSchema).optional()
});

export const petDietSchema = z.object({
  petId: z.string().uuid(),
  dietId: z.string().uuid(),
  dailyGrams: z.coerce.number().positive(),
  portionsPerDay: z.coerce.number().int().min(1).max(10).default(1),
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional().nullable()
});

export const productionSheetQuerySchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD')
});

export type DietInput = z.infer<typeof dietSchema>;
export type DietUpdateInput = z.infer<typeof dietUpdateSchema>;
export type PetDietInput = z.infer<typeof petDietSchema>;
