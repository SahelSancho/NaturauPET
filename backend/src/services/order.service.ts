import { IngredientCategory, OrderStatus, Prisma, RouteShift } from '@prisma/client';
import { orderRepository } from '../repositories/order.repository';
import { clientRepository } from '../repositories/client.repository';
import { petRepository } from '../repositories/pet.repository';
import { dietRepository } from '../repositories/diet.repository';
import { OrderInput, OrderUpdateInput } from '../schemas/order.schema';
import { AppError, NotFoundError } from '../utils/app-error';
import { addDays, parseDateOnly } from '../utils/dates';
import { gramsToKg, round, toNumber } from '../utils/decimal';

type OrderWithRelations = NonNullable<Awaited<ReturnType<typeof orderRepository.findById>>>;

const CATEGORIES: IngredientCategory[] = ['PROTEINA', 'CARBOIDRATO', 'LEGUME', 'VISCERA'];

function serializeOrder(order: OrderWithRelations) {
  return {
    ...order,
    gramsPerPortion: toNumber(order.gramsPerPortion),
    totalGrams: round(toNumber(order.gramsPerPortion) * order.portionsCount)
  };
}

function emptyCategoryMap() {
  return CATEGORIES.reduce(
    (acc, category) => {
      acc[category] = { grams: 0, kg: 0, items: [] as Array<{
        ingredientId: string;
        name: string;
        grams: number;
        kg: number;
        cost: number;
      }> };
      return acc;
    },
    {} as Record<IngredientCategory, { grams: number; kg: number; items: Array<{
      ingredientId: string;
      name: string;
      grams: number;
      kg: number;
      cost: number;
    }> }>
  );
}

export const orderService = {
  async list(query: {
    page: number;
    limit: number;
    date?: string;
    from?: string;
    to?: string;
    status?: OrderStatus;
    routeShift?: RouteShift;
    clientId?: string;
    petId?: string;
  }) {
    const where: Prisma.OrderWhereInput = {};
    if (query.date) where.productionDate = parseDateOnly(query.date);
    if (query.from || query.to) {
      where.productionDate = {
        ...(query.from ? { gte: parseDateOnly(query.from) } : {}),
        ...(query.to ? { lte: parseDateOnly(query.to) } : {})
      };
    }
    if (query.status) where.status = query.status;
    if (query.routeShift) where.routeShift = query.routeShift;
    if (query.clientId) where.clientId = query.clientId;
    if (query.petId) where.petId = query.petId;

    const skip = (query.page - 1) * query.limit;
    const [items, total] = await Promise.all([
      orderRepository.findMany({ skip, take: query.limit, where }),
      orderRepository.count(where)
    ]);

    return {
      items: items.map(serializeOrder),
      pagination: {
        page: query.page,
        limit: query.limit,
        total,
        pages: Math.ceil(total / query.limit)
      }
    };
  },

  async getById(id: string) {
    const order = await orderRepository.findById(id);
    if (!order) {
      throw new NotFoundError('Pedido');
    }
    return serializeOrder(order);
  },

  async create(input: OrderInput) {
    const [client, pet, diet] = await Promise.all([
      clientRepository.findById(input.clientId),
      petRepository.findById(input.petId),
      dietRepository.findById(input.dietId)
    ]);

    if (!client) throw new AppError(400, 'Cliente nao encontrado');
    if (!pet) throw new AppError(400, 'Pet nao encontrado');
    if (!diet) throw new AppError(400, 'Dieta nao encontrada');
    if (pet.clientId !== input.clientId) {
      throw new AppError(400, 'O pet nao pertence ao cliente informado');
    }

    const productionDate = parseDateOnly(input.productionDate);
    const manufacturedAt = input.manufacturedAt ? new Date(input.manufacturedAt) : productionDate;
    const expiresAt = input.expiresAt ? new Date(input.expiresAt) : addDays(productionDate, 3);

    const order = await orderRepository.create({
      productionDate,
      clientId: input.clientId,
      petId: input.petId,
      dietId: input.dietId,
      gramsPerPortion: input.gramsPerPortion,
      portionsCount: input.portionsCount,
      routeShift: input.routeShift,
      notes: input.notes,
      manufacturedAt,
      expiresAt
    });

    return serializeOrder(order);
  },

  async update(id: string, input: OrderUpdateInput) {
    const current = await orderRepository.findById(id);
    if (!current) {
      throw new NotFoundError('Pedido');
    }
    if (current.status === 'CONCLUIDO' || current.status === 'CANCELADO') {
      throw new AppError(400, 'Pedido encerrado nao pode ser editado');
    }

    if (input.petId || input.clientId) {
      const petId = input.petId ?? current.petId;
      const clientId = input.clientId ?? current.clientId;
      const pet = await petRepository.findById(petId);
      if (!pet) throw new AppError(400, 'Pet nao encontrado');
      if (pet.clientId !== clientId) {
        throw new AppError(400, 'O pet nao pertence ao cliente informado');
      }
    }

    const order = await orderRepository.update(id, {
      productionDate: input.productionDate ? parseDateOnly(input.productionDate) : undefined,
      clientId: input.clientId,
      petId: input.petId,
      dietId: input.dietId,
      gramsPerPortion: input.gramsPerPortion,
      portionsCount: input.portionsCount,
      routeShift: input.routeShift,
      notes: input.notes,
      manufacturedAt: input.manufacturedAt ? new Date(input.manufacturedAt) : undefined,
      expiresAt: input.expiresAt ? new Date(input.expiresAt) : undefined
    });

    return serializeOrder(order);
  },

  async updateStatus(id: string, status: OrderStatus) {
    const current = await orderRepository.findById(id);
    if (!current) {
      throw new NotFoundError('Pedido');
    }
    return serializeOrder(await orderRepository.updateStatus(id, status));
  },

  async remove(id: string) {
    const current = await orderRepository.findById(id);
    if (!current) {
      throw new NotFoundError('Pedido');
    }
    return orderRepository.remove(id);
  },

  async calculateFair(dateStr: string) {
    const productionDate = parseDateOnly(dateStr);
    const orders = await orderRepository.findByDate(productionDate, [
      OrderStatus.PENDENTE,
      OrderStatus.EM_PRODUCAO,
      OrderStatus.CONCLUIDO
    ]);

    const ingredientMap = new Map<
      string,
      {
        ingredientId: string;
        name: string;
        category: IngredientCategory;
        grams: number;
        costPerKg: number;
      }
    >();

    let totalGrams = 0;
    let estimatedCost = 0;
    const ordersSummary = orders.map((order) => {
      const orderGrams = toNumber(order.gramsPerPortion) * order.portionsCount;
      totalGrams += orderGrams;
      const recipeGrams = order.diet.components.reduce((sum, c) => sum + toNumber(c.grams), 0) || 1;
      const scale = orderGrams / recipeGrams;
      let orderCost = 0;

      for (const component of order.diet.components) {
        const grams = toNumber(component.grams) * scale;
        const cost = (grams / 1000) * toNumber(component.ingredient.costPerKg);
        orderCost += cost;
        estimatedCost += cost;
        const current = ingredientMap.get(component.ingredientId) ?? {
          ingredientId: component.ingredientId,
          name: component.ingredient.name,
          category: component.ingredient.category,
          grams: 0,
          costPerKg: toNumber(component.ingredient.costPerKg)
        };
        current.grams += grams;
        ingredientMap.set(component.ingredientId, current);
      }

      return {
        orderId: order.id,
        petName: order.pet.name,
        tutorName: order.client.name,
        dietName: order.diet.name,
        dietType: order.diet.type,
        grams: round(orderGrams),
        kg: gramsToKg(orderGrams),
        portions: order.portionsCount,
        routeShift: order.routeShift,
        status: order.status,
        estimatedCost: round(orderCost, 2)
      };
    });

    const categories = emptyCategoryMap();
    for (const item of ingredientMap.values()) {
      categories[item.category].grams += item.grams;
      categories[item.category].items.push({
        ingredientId: item.ingredientId,
        name: item.name,
        grams: round(item.grams),
        kg: gramsToKg(item.grams),
        cost: round((item.grams / 1000) * item.costPerKg, 2)
      });
    }

    for (const category of CATEGORIES) {
      categories[category].grams = round(categories[category].grams);
      categories[category].kg = gramsToKg(categories[category].grams);
      categories[category].items.sort((a, b) => b.grams - a.grams);
    }

    return {
      productionDate: dateStr,
      ordersCount: orders.length,
      totalGrams: round(totalGrams),
      totalKg: gramsToKg(totalGrams),
      estimatedCost: round(estimatedCost, 2),
      categories,
      orders: ordersSummary
    };
  }
};
