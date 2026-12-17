import { Request, Response } from 'express';
import { RouteShift } from '@prisma/client';
import { routeService } from '../services/route.service';
import { queryString } from '../utils/params';

export const routeController = {
  async group(req: Request, res: Response) {
    const shift = queryString(req, 'shift') as RouteShift | undefined;
    const result = await routeService.groupByDate(queryString(req, 'date') ?? '', shift);
    res.json(result);
  },

  async export(req: Request, res: Response) {
    const shift = queryString(req, 'shift') as RouteShift | undefined;
    const result = await routeService.export(queryString(req, 'date') ?? '', shift);

    if (queryString(req, 'format') === 'csv') {
      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Content-Disposition', `attachment; filename="${result.filename}"`);
      res.send(result.csv);
      return;
    }

    res.json(result);
  }
};
