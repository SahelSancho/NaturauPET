import { z } from 'zod';

export const companySchema = z.object({
  razaoSocial: z.string().trim().min(2).max(180),
  nomeFantasia: z.string().trim().max(180).optional().nullable(),
  cnpj: z.string().trim().min(14).max(18),
  inscricaoEstadual: z.string().trim().max(30).optional().nullable(),
  street: z.string().trim().min(2).max(180),
  number: z.string().trim().min(1).max(20),
  complement: z.string().trim().max(80).optional().nullable(),
  neighborhood: z.string().trim().min(2).max(80),
  city: z.string().trim().min(2).max(80),
  state: z.string().trim().length(2),
  zipCode: z.string().trim().min(8).max(10),
  phone: z.string().trim().max(20).optional().nullable(),
  email: z.string().trim().email().optional().nullable(),
  whatsapp: z.string().trim().max(20).optional().nullable(),
  storeUrl: z.string().trim().url().optional().nullable()
});

export const companyUpdateSchema = companySchema.partial();

export type CompanyInput = z.infer<typeof companySchema>;
export type CompanyUpdateInput = z.infer<typeof companyUpdateSchema>;
