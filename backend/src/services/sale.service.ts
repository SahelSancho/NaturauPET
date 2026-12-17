import { Prisma } from '@prisma/client';
import { saleRepository } from '../repositories/sale.repository';
import { clientRepository } from '../repositories/client.repository';
import { orderRepository } from '../repositories/order.repository';
import { SaleInput, SaleUpdateInput } from '../schemas/sale.schema';
import { AppError, NotFoundError } from '../utils/app-error';
import { parseDateOnly } from '../utils/dates';
import { round, toNumber } from '../utils/decimal';

type SaleRecord = NonNullable<Awaited<ReturnType<typeof saleRepository.findById>>>;

function serializeSale(sale: SaleRecord) {
  return {
    ...sale,
    grossValue: toNumber(sale.grossValue),
    discount: toNumber(sale.discount),
    netValue: toNumber(sale.netValue),
    ingredientCost: toNumber(sale.ingredientCost)
  };
}

function computeCostFromOrder(order: NonNullable<Awaited<ReturnType<typeof orderRepository.findById>>>) {
  const orderGrams = toNumber(order.gramsPerPortion) * order.portionsCount;
  const recipeGrams = order.diet.components.reduce((sum, c) => sum + toNumber(c.grams), 0) || 1;
  const scale = orderGrams / recipeGrams;
  return round(
    order.diet.components.reduce((sum, component) => {
      const grams = toNumber(component.grams) * scale;
      return sum + (grams / 1000) * toNumber(component.ingredient.costPerKg);
    }, 0),
    2
  );
}

export const saleService = {
  async list(query: {
    page: number;
    limit: number;
    from?: string;
    to?: string;
    paymentStatus?: SaleInput['paymentStatus'];
    clientId?: string;
  }) {
    const where: Prisma.SaleWhereInput = {};
    if (query.from || query.to) {
      where.saleDate = {
        ...(query.from ? { gte: parseDateOnly(query.from) } : {}),
        ...(query.to ? { lte: parseDateOnly(query.to) } : {})
      };
    }
    if (query.paymentStatus) where.paymentStatus = query.paymentStatus;
    if (query.clientId) where.clientId = query.clientId;

    const skip = (query.page - 1) * query.limit;
    const [items, total] = await Promise.all([
      saleRepository.findMany({ skip, take: query.limit, where }),
      saleRepository.count(where)
    ]);

    return {
      items: items.map(serializeSale),
      pagination: {
        page: query.page,
        limit: query.limit,
        total,
        pages: Math.ceil(total / query.limit)
      }
    };
  },

  async getById(id: string) {
    const sale = await saleRepository.findById(id);
    if (!sale) {
      throw new NotFoundError('Venda');
    }
    return serializeSale(sale);
  },

  async create(input: SaleInput) {
    const client = await clientRepository.findById(input.clientId);
    if (!client) {
      throw new AppError(400, 'Cliente nao encontrado');
    }

    let ingredientCost = input.ingredientCost ?? 0;
    if (input.orderId) {
      const order = await orderRepository.findById(input.orderId);
      if (!order) {
        throw new AppError(400, 'Pedido vinculado nao encontrado');
      }
      if (order.clientId !== input.clientId) {
        throw new AppError(400, 'Pedido nao pertence ao cliente informado');
      }
      if (input.ingredientCost === undefined) {
        ingredientCost = computeCostFromOrder(order);
      }
    }

    const netValue = round(input.grossValue - input.discount, 2);
    if (netValue < 0) {
      throw new AppError(400, 'Desconto maior que o valor bruto');
    }

    const sale = await saleRepository.create({
      clientId: input.clientId,
      orderId: input.orderId ?? null,
      saleDate: parseDateOnly(input.saleDate),
      grossValue: input.grossValue,
      discount: input.discount,
      netValue,
      ingredientCost,
      paymentMethod: input.paymentMethod,
      paymentStatus: input.paymentStatus ?? 'PENDENTE',
      notes: input.notes
    });

    return serializeSale(sale);
  },

  async update(id: string, input: SaleUpdateInput) {
    const current = await saleRepository.findById(id);
    if (!current) {
      throw new NotFoundError('Venda');
    }

    const grossValue = input.grossValue ?? toNumber(current.grossValue);
    const discount = input.discount ?? toNumber(current.discount);
    const netValue = round(grossValue - discount, 2);
    if (netValue < 0) {
      throw new AppError(400, 'Desconto maior que o valor bruto');
    }

    const sale = await saleRepository.update(id, {
      clientId: input.clientId,
      orderId: input.orderId,
      saleDate: input.saleDate ? parseDateOnly(input.saleDate) : undefined,
      grossValue: input.grossValue,
      discount: input.discount,
      netValue,
      ingredientCost: input.ingredientCost,
      paymentMethod: input.paymentMethod,
      paymentStatus: input.paymentStatus,
      notes: input.notes
    });

    return serializeSale(sale);
  },

  async remove(id: string) {
    const current = await saleRepository.findById(id);
    if (!current) {
      throw new NotFoundError('Venda');
    }
    return saleRepository.remove(id);
  }
};
