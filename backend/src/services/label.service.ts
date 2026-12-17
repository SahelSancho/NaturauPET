import { orderRepository } from '../repositories/order.repository';
import { NotFoundError } from '../utils/app-error';
import { formatDateOnly, parseDateOnly } from '../utils/dates';
import { toNumber } from '../utils/decimal';

function buildLabel(order: NonNullable<Awaited<ReturnType<typeof orderRepository.findById>>>) {
  const manufactured = order.manufacturedAt ?? order.productionDate;
  const expires = order.expiresAt;
  return {
    orderId: order.id,
    petName: order.pet.name,
    tutorName: order.client.name,
    species: order.pet.species,
    dietName: order.diet.name,
    dietType: order.diet.type,
    grams: toNumber(order.gramsPerPortion),
    portionsCount: order.portionsCount,
    productionDate: formatDateOnly(order.productionDate),
    manufacturedAt: manufactured ? formatDateOnly(manufactured) : null,
    expiresAt: expires ? formatDateOnly(expires) : null,
    instructions: order.diet.instructions ?? 'Manter refrigerado. Servir em temperatura ambiente.',
    routeShift: order.routeShift,
    qrPayload: `NATURAU|${order.id}|${order.pet.name}|${toNumber(order.gramsPerPortion)}g`
  };
}

export const labelService = {
  async byOrder(orderId: string) {
    const order = await orderRepository.findById(orderId);
    if (!order) {
      throw new NotFoundError('Pedido');
    }
    return buildLabel(order);
  },

  async byDate(dateStr: string) {
    const orders = await orderRepository.findByDate(parseDateOnly(dateStr));
    return {
      productionDate: dateStr,
      count: orders.length,
      labels: orders.filter((order) => order.status !== 'CANCELADO').map(buildLabel)
    };
  }
};
