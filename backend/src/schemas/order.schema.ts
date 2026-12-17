import { z } from 'zod';
import { OrderStatus, RouteShift } from '@prisma/client';

export const orderSchema = z.object({
  productionDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  clientId: z.string().uuid(),
  petId: z.string().uuid(),
  dietId: z.string().uuid(),
  gramsPerPortion: z.coerce.number().positive(),
  portionsCount: z.coerce.number().int().min(1),
  routeShift: z.nativeEnum(RouteShift),
  notes: z.string().trim().max(1000).optional().nullable(),
  manufacturedAt: z.string().datetime().optional().nullable(),
  expiresAt: z.string().datetime().optional().nullable()
});

export const orderUpdateSchema = orderSchema.partial();

export const orderStatusSchema = z.object({
  status: z.nativeEnum(OrderStatus)
});

export const orderQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(200).default(50),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  from: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  to: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  status: z.nativeEnum(OrderStatus).optional(),
  routeShift: z.nativeEnum(RouteShift).optional(),
  clientId: z.string().uuid().optional(),
  petId: z.string().uuid().optional()
});

export type OrderInput = z.infer<typeof orderSchema>;
export type OrderUpdateInput = z.infer<typeof orderUpdateSchema>;
