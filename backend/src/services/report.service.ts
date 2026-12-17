import { orderRepository } from '../repositories/order.repository';
import { saleRepository } from '../repositories/sale.repository';
import { orderService } from './order.service';
import { parseDateOnly } from '../utils/dates';
import { gramsToKg, round, toNumber } from '../utils/decimal';

function monthRange(month: string) {
  const [year, mm] = month.split('-').map(Number);
  const from = new Date(Date.UTC(year, mm - 1, 1));
  const to = new Date(Date.UTC(year, mm, 0));
  return { from, to };
}

export const reportService = {
  async dailyProduction(dateStr: string) {
    const fair = await orderService.calculateFair(dateStr);
    return {
      type: 'producao-diaria',
      ...fair
    };
  },

  async monthlyProduction(month: string) {
    const { from, to } = monthRange(month);
    const orders = await orderRepository.findByPeriod(from, to);
    const byDay = new Map<string, { date: string; orders: number; grams: number; cost: number }>();

    for (const order of orders) {
      const date = order.productionDate.toISOString().slice(0, 10);
      const grams = toNumber(order.gramsPerPortion) * order.portionsCount;
      const recipeGrams = order.diet.components.reduce((sum, c) => sum + toNumber(c.grams), 0) || 1;
      const scale = grams / recipeGrams;
      const cost = order.diet.components.reduce((sum, component) => {
        return sum + ((toNumber(component.grams) * scale) / 1000) * toNumber(component.ingredient.costPerKg);
      }, 0);
      const current = byDay.get(date) ?? { date, orders: 0, grams: 0, cost: 0 };
      current.orders += 1;
      current.grams += grams;
      current.cost += cost;
      byDay.set(date, current);
    }

    const days = Array.from(byDay.values())
      .sort((a, b) => a.date.localeCompare(b.date))
      .map((day) => ({
        date: day.date,
        orders: day.orders,
        grams: round(day.grams),
        kg: gramsToKg(day.grams),
        estimatedCost: round(day.cost, 2)
      }));

    const totals = days.reduce(
      (acc, day) => {
        acc.orders += day.orders;
        acc.grams += day.grams;
        acc.cost += day.estimatedCost;
        return acc;
      },
      { orders: 0, grams: 0, cost: 0 }
    );

    return {
      type: 'producao-mensal',
      month,
      totals: {
        orders: totals.orders,
        grams: round(totals.grams),
        kg: gramsToKg(totals.grams),
        estimatedCost: round(totals.cost, 2)
      },
      days
    };
  },

  async fairHistory(fromStr: string, toStr: string) {
    const from = parseDateOnly(fromStr);
    const to = parseDateOnly(toStr);
    const orders = await orderRepository.findByPeriod(from, to);
    const byDate = new Map<string, { date: string; grams: number; orders: number }>();

    for (const order of orders) {
      const date = order.productionDate.toISOString().slice(0, 10);
      const grams = toNumber(order.gramsPerPortion) * order.portionsCount;
      const current = byDate.get(date) ?? { date, grams: 0, orders: 0 };
      current.grams += grams;
      current.orders += 1;
      byDate.set(date, current);
    }

    return {
      type: 'historico-feira',
      from: fromStr,
      to: toStr,
      items: Array.from(byDate.values())
        .sort((a, b) => a.date.localeCompare(b.date))
        .map((item) => ({
          date: item.date,
          orders: item.orders,
          grams: round(item.grams),
          kg: gramsToKg(item.grams)
        }))
    };
  },

  async sales(fromStr: string, toStr: string) {
    const from = parseDateOnly(fromStr);
    const to = parseDateOnly(toStr);
    const sales = await saleRepository.findByPeriod(from, to);

    const totals = sales.reduce(
      (acc, sale) => {
        acc.gross += toNumber(sale.grossValue);
        acc.discount += toNumber(sale.discount);
        acc.net += toNumber(sale.netValue);
        acc.cost += toNumber(sale.ingredientCost);
        acc.count += 1;
        if (sale.paymentStatus === 'PAGO') acc.received += toNumber(sale.netValue);
        if (sale.paymentStatus === 'PENDENTE' || sale.paymentStatus === 'PARCIAL') acc.open += toNumber(sale.netValue);
        acc.byMethod[sale.paymentMethod] = (acc.byMethod[sale.paymentMethod] ?? 0) + toNumber(sale.netValue);
        return acc;
      },
      {
        gross: 0,
        discount: 0,
        net: 0,
        cost: 0,
        received: 0,
        open: 0,
        count: 0,
        byMethod: {} as Record<string, number>
      }
    );

    return {
      type: 'vendas',
      from: fromStr,
      to: toStr,
      totals: {
        count: totals.count,
        gross: round(totals.gross, 2),
        discount: round(totals.discount, 2),
        net: round(totals.net, 2),
        cost: round(totals.cost, 2),
        margin: round(totals.net - totals.cost, 2),
        received: round(totals.received, 2),
        open: round(totals.open, 2),
        byMethod: Object.fromEntries(
          Object.entries(totals.byMethod).map(([method, value]) => [method, round(value, 2)])
        )
      }
    };
  }
};
