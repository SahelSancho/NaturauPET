import { Prisma } from '@prisma/client';
import { clientRepository } from '../repositories/client.repository';
import { ClientInput, ClientUpdateInput } from '../schemas/client.schema';
import { ConflictError, NotFoundError } from '../utils/app-error';

function buildWhere(query: {
  search?: string;
  type?: ClientInput['type'];
  city?: string;
  active?: boolean;
}): Prisma.ClientWhereInput {
  const where: Prisma.ClientWhereInput = {};
  if (query.type) where.type = query.type;
  if (typeof query.active === 'boolean') where.active = query.active;
  if (query.city) {
    where.addresses = { some: { city: { contains: query.city, mode: 'insensitive' } } };
  }
  if (query.search) {
    where.OR = [
      { name: { contains: query.search, mode: 'insensitive' } },
      { document: { contains: query.search } },
      { email: { contains: query.search, mode: 'insensitive' } },
      { phone: { contains: query.search } },
      { whatsapp: { contains: query.search } }
    ];
  }
  return where;
}

export const clientService = {
  async list(query: {
    page: number;
    limit: number;
    search?: string;
    type?: ClientInput['type'];
    city?: string;
    active?: boolean;
  }) {
    const where = buildWhere(query);
    const skip = (query.page - 1) * query.limit;
    const [items, total] = await Promise.all([
      clientRepository.findMany({ skip, take: query.limit, where }),
      clientRepository.count(where)
    ]);
    return {
      items,
      pagination: {
        page: query.page,
        limit: query.limit,
        total,
        pages: Math.ceil(total / query.limit)
      }
    };
  },

  async getById(id: string) {
    const client = await clientRepository.findById(id);
    if (!client) {
      throw new NotFoundError('Cliente');
    }
    return client;
  },

  async create(input: ClientInput) {
    const duplicated = await clientRepository.findByDocument(input.document);
    if (duplicated) {
      throw new ConflictError('Documento ja cadastrado');
    }

    const { addresses, ...data } = input;
    return clientRepository.create({
      ...data,
      addresses: { create: addresses }
    });
  },

  async update(id: string, input: ClientUpdateInput) {
    const client = await clientRepository.findById(id);
    if (!client) {
      throw new NotFoundError('Cliente');
    }

    if (input.document && input.document !== client.document) {
      const duplicated = await clientRepository.findByDocument(input.document);
      if (duplicated) {
        throw new ConflictError('Documento ja cadastrado');
      }
    }

    const { addresses, ...data } = input;
    if (addresses) {
      await clientRepository.replaceAddresses(id, addresses);
    }

    return clientRepository.update(id, data);
  },

  async remove(id: string) {
    const client = await clientRepository.findById(id);
    if (!client) {
      throw new NotFoundError('Cliente');
    }
    return clientRepository.remove(id);
  }
};
