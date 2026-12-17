import { z } from 'zod';
import { AddressType, PersonType } from '@prisma/client';

export const addressSchema = z.object({
  type: z.nativeEnum(AddressType),
  street: z.string().trim().min(2).max(180),
  number: z.string().trim().min(1).max(20),
  complement: z.string().trim().max(80).optional().nullable(),
  neighborhood: z.string().trim().min(2).max(80),
  city: z.string().trim().min(2).max(80),
  state: z.string().trim().length(2),
  zipCode: z.string().trim().min(8).max(10),
  reference: z.string().trim().max(180).optional().nullable()
});

export const clientSchema = z.object({
  type: z.nativeEnum(PersonType),
  name: z.string().trim().min(2).max(180),
  document: z.string().trim().min(11).max(18),
  email: z.string().trim().email().optional().nullable(),
  phone: z.string().trim().max(20).optional().nullable(),
  whatsapp: z.string().trim().max(20).optional().nullable(),
  notes: z.string().trim().max(1000).optional().nullable(),
  active: z.boolean().optional(),
  addresses: z.array(addressSchema).min(1)
});

export const clientUpdateSchema = clientSchema.partial().extend({
  addresses: z.array(addressSchema).optional()
});

export const clientQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  search: z.string().trim().optional(),
  type: z.nativeEnum(PersonType).optional(),
  city: z.string().trim().optional(),
  // z.coerce.boolean() transformaria "false" em true.
  active: z.enum(['true', 'false']).transform((v) => v === 'true').optional()
});

export type ClientInput = z.infer<typeof clientSchema>;
export type ClientUpdateInput = z.infer<typeof clientUpdateSchema>;
export type AddressInput = z.infer<typeof addressSchema>;
