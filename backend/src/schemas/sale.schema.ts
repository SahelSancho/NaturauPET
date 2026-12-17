import { z } from 'zod';
import { PaymentMethod, PaymentStatus } from '@prisma/client';

export const saleSchema = z.object({
  clientId: z.string().uuid(),
  orderId: z.string().uuid().optional().nullable(),
  saleDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  grossValue: z.coerce.number().nonnegative(),
  discount: z.coerce.number().nonnegative().default(0),
  ingredientCost: z.coerce.number().nonnegative().optional(),
  paymentMethod: z.nativeEnum(PaymentMethod),
  paymentStatus: z.nativeEnum(PaymentStatus).optional(),
  notes: z.string().trim().max(1000).optional().nullable()
});

export const saleUpdateSchema = saleSchema.partial();

export const saleQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  from: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  to: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  paymentStatus: z.nativeEnum(PaymentStatus).optional(),
  clientId: z.string().uuid().optional()
});

export type SaleInput = z.infer<typeof saleSchema>;
export type SaleUpdateInput = z.infer<typeof saleUpdateSchema>;
