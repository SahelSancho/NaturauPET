import { Prisma } from '@prisma/client';
import { petRepository } from '../repositories/pet.repository';
import { clientRepository } from '../repositories/client.repository';
import { PetInput, PetUpdateInput } from '../schemas/pet.schema';
import { AppError, NotFoundError } from '../utils/app-error';
import { parseDateOnly, petAge } from '../utils/dates';
import { toNumber, round } from '../utils/decimal';

export const petService = {
  async list(query: {
    page: number;
    limit: number;
    search?: string;
    clientId?: string;
    species?: PetInput['species'];
    active?: boolean;
  }) {
    const where: Prisma.PetWhereInput = {};
    if (query.clientId) where.clientId = query.clientId;
    if (query.species) where.species = query.species;
    if (typeof query.active === 'boolean') where.active = query.active;
    if (query.search) {
      where.OR = [
        { name: { contains: query.search, mode: 'insensitive' } },
        { breed: { contains: query.search, mode: 'insensitive' } },
        { client: { name: { contains: query.search, mode: 'insensitive' } } }
      ];
    }

    const skip = (query.page - 1) * query.limit;
    const [items, total] = await Promise.all([
      petRepository.findMany({ skip, take: query.limit, where }),
      petRepository.count(where)
    ]);

    return {
      items: items.map((pet) => ({
        ...pet,
        weightKg: toNumber(pet.weightKg),
        age: petAge(pet.birthDate)
      })),
      pagination: {
        page: query.page,
        limit: query.limit,
        total,
        pages: Math.ceil(total / query.limit)
      }
    };
  },

  async getById(id: string) {
    const pet = await petRepository.findById(id);
    if (!pet) {
      throw new NotFoundError('Pet');
    }
    return {
      ...pet,
      weightKg: toNumber(pet.weightKg),
      age: petAge(pet.birthDate)
    };
  },

  async create(input: PetInput) {
    const tutor = await clientRepository.findById(input.clientId);
    if (!tutor) {
      throw new AppError(400, 'Tutor (cliente) nao encontrado');
    }

    const pet = await petRepository.create({
      name: input.name,
      species: input.species,
      breed: input.breed,
      birthDate: input.birthDate ? parseDateOnly(input.birthDate) : null,
      weightKg: input.weightKg,
      notes: input.notes,
      active: input.active ?? true,
      client: { connect: { id: input.clientId } }
    });

    return {
      ...pet,
      weightKg: toNumber(pet.weightKg),
      age: petAge(pet.birthDate)
    };
  },

  async update(id: string, input: PetUpdateInput) {
    const pet = await petRepository.findById(id);
    if (!pet) {
      throw new NotFoundError('Pet');
    }

    const updated = await petRepository.update(id, {
      name: input.name,
      species: input.species,
      breed: input.breed,
      birthDate: input.birthDate ? parseDateOnly(input.birthDate) : input.birthDate,
      weightKg: input.weightKg,
      notes: input.notes,
      active: input.active
    });

    return {
      ...updated,
      weightKg: toNumber(updated.weightKg),
      age: petAge(updated.birthDate)
    };
  },

  async remove(id: string) {
    const pet = await petRepository.findById(id);
    if (!pet) {
      throw new NotFoundError('Pet');
    }
    return petRepository.remove(id);
  },

  async orderHistory(petId: string) {
    const pet = await petRepository.findById(petId);
    if (!pet) {
      throw new NotFoundError('Pet');
    }
    const orders = await petRepository.ordersByPet(petId);
    return orders.map((order) => ({
      ...order,
      gramsPerPortion: toNumber(order.gramsPerPortion),
      totalGrams: round(toNumber(order.gramsPerPortion) * order.portionsCount)
    }));
  },

  async financialHistory(petId: string) {
    const pet = await petRepository.findById(petId);
    if (!pet) {
      throw new NotFoundError('Pet');
    }

    const sales = await petRepository.salesByPet(petId);
    const totals = sales.reduce(
      (acc, sale) => {
        const gross = toNumber(sale.grossValue);
        const discount = toNumber(sale.discount);
        const net = toNumber(sale.netValue);
        const cost = toNumber(sale.ingredientCost);
        acc.gross += gross;
        acc.discount += discount;
        acc.net += net;
        acc.cost += cost;
        if (sale.paymentStatus === 'PAGO') acc.received += net;
        if (sale.paymentStatus === 'PENDENTE' || sale.paymentStatus === 'PARCIAL') acc.open += net;
        return acc;
      },
      { gross: 0, discount: 0, net: 0, cost: 0, received: 0, open: 0 }
    );

    return {
      pet: { id: pet.id, name: pet.name, tutor: pet.client.name },
      totals: {
        gross: round(totals.gross, 2),
        discount: round(totals.discount, 2),
        net: round(totals.net, 2),
        cost: round(totals.cost, 2),
        margin: round(totals.net - totals.cost, 2),
        received: round(totals.received, 2),
        open: round(totals.open, 2)
      },
      sales: sales.map((sale) => ({
        ...sale,
        grossValue: toNumber(sale.grossValue),
        discount: toNumber(sale.discount),
        netValue: toNumber(sale.netValue),
        ingredientCost: toNumber(sale.ingredientCost)
      }))
    };
  }
};
