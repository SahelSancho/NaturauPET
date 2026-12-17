import { AddressType, RouteShift } from '@prisma/client';
import { orderRepository } from '../repositories/order.repository';
import { parseDateOnly } from '../utils/dates';
import { round, toNumber } from '../utils/decimal';

const SHIFT_LABEL: Record<RouteShift, string> = {
  MANHA: 'Manha',
  TARDE: 'Tarde',
  RETIRADA: 'Retirada'
};

function pickAddress(addresses: Array<{ type: AddressType; street: string; number: string; complement: string | null; neighborhood: string; city: string; state: string; zipCode: string; reference: string | null }>) {
  return addresses.find((item) => item.type === AddressType.ENTREGA) ?? addresses.find((item) => item.type === AddressType.PRINCIPAL) ?? null;
}

function formatAddress(address: ReturnType<typeof pickAddress>) {
  if (!address) return '';
  const complement = address.complement ? ` ${address.complement}` : '';
  return `${address.street}, ${address.number}${complement} - ${address.neighborhood}, ${address.city}/${address.state} CEP ${address.zipCode}`;
}

export const routeService = {
  async groupByDate(dateStr: string, shift?: RouteShift) {
    const productionDate = parseDateOnly(dateStr);
    const orders = await orderRepository.findByDateAndShift(productionDate, shift);

    const buckets: Record<RouteShift, typeof orders> = {
      MANHA: [],
      TARDE: [],
      RETIRADA: []
    };

    for (const order of orders) {
      buckets[order.routeShift].push(order);
    }

    const mapShift = (routeShift: RouteShift) => {
      const lines = buckets[routeShift].map((order, index) => {
        const address = pickAddress(order.client.addresses);
        return {
          sequence: index + 1,
          orderId: order.id,
          tutor: order.client.name,
          phone: order.client.phone ?? order.client.whatsapp,
          pet: order.pet.name,
          diet: order.diet.name,
          dietType: order.diet.type,
          gramsPerPortion: toNumber(order.gramsPerPortion),
          portionsCount: order.portionsCount,
          totalGrams: round(toNumber(order.gramsPerPortion) * order.portionsCount),
          address: formatAddress(address),
          neighborhood: address?.neighborhood ?? '',
          city: address?.city ?? '',
          zipCode: address?.zipCode ?? '',
          reference: address?.reference ?? '',
          notes: order.notes
        };
      });

      return {
        shift: routeShift,
        label: SHIFT_LABEL[routeShift],
        stops: lines.length,
        totalGrams: round(lines.reduce((sum, line) => sum + line.totalGrams, 0)),
        lines
      };
    };

    return {
      productionDate: dateStr,
      routes: [mapShift('MANHA'), mapShift('TARDE'), mapShift('RETIRADA')]
    };
  },

  async export(dateStr: string, shift?: RouteShift) {
    const grouped = await this.groupByDate(dateStr, shift);
    const rows = grouped.routes.flatMap((route) =>
      route.lines.map((line) => ({
        data: grouped.productionDate,
        turno: route.label,
        sequencia: line.sequence,
        tutor: line.tutor,
        telefone: line.phone,
        pet: line.pet,
        dieta: line.diet,
        tipoDieta: line.dietType,
        gramatura: line.gramsPerPortion,
        porcoes: line.portionsCount,
        totalGramas: line.totalGrams,
        endereco: line.address,
        bairro: line.neighborhood,
        cidade: line.city,
        cep: line.zipCode,
        referencia: line.reference,
        observacoes: line.notes
      }))
    );

    const header = [
      'data',
      'turno',
      'sequencia',
      'tutor',
      'telefone',
      'pet',
      'dieta',
      'tipoDieta',
      'gramatura',
      'porcoes',
      'totalGramas',
      'endereco',
      'bairro',
      'cidade',
      'cep',
      'referencia',
      'observacoes'
    ];

    const csv = [
      header.join(';'),
      ...rows.map((row) =>
        header
          .map((key) => {
            const value = row[key as keyof typeof row];
            const text = value === null || value === undefined ? '' : String(value);
            return `"${text.replace(/"/g, '""')}"`;
          })
          .join(';')
      )
    ].join('\n');

    return {
      productionDate: dateStr,
      filename: `rotas-naturau-${dateStr}${shift ? `-${shift.toLowerCase()}` : ''}.csv`,
      rows,
      csv
    };
  }
};
