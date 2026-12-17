import { z } from 'zod';
import { Species } from '@prisma/client';

export const petSchema = z.object({
  clientId: z.string().uuid(),
  name: z.string().trim().min(1).max(80),
  species: z.nativeEnum(Species),
  breed: z.string().trim().min(1).max(80),
  birthDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional().nullable(),
  weightKg: z.coerce.number().positive().max(200),
  notes: z.string().trim().max(1000).optional().nullable(),
  active: z.boolean().optional()
});

export const petUpdateSchema = petSchema.partial().omit({ clientId: true });

export const petQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  search: z.string().trim().optional(),
  clientId: z.string().uuid().optional(),
  species: z.nativeEnum(Species).optional(),
  active: z.coerce.boolean().optional()
});

export type PetInput = z.infer<typeof petSchema>;
export type PetUpdateInput = z.infer<typeof petUpdateSchema>;
