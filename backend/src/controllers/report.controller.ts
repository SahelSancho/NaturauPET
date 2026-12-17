import { Request, Response } from 'express';
import { reportService } from '../services/report.service';
import { AppError } from '../utils/app-error';
import { queryString } from '../utils/params';

export const reportController = {
  async daily(req: Request, res: Response) {
    const date = queryString(req, 'date') ?? '';
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      throw new AppError(400, 'Informe date no formato YYYY-MM-DD');
    }
    res.json(await reportService.dailyProduction(date));
  },

  async monthly(req: Request, res: Response) {
    const month = queryString(req, 'month') ?? '';
    if (!/^\d{4}-\d{2}$/.test(month)) {
      throw new AppError(400, 'Informe month no formato YYYY-MM');
    }
    res.json(await reportService.monthlyProduction(month));
  },

  async fairHistory(req: Request, res: Response) {
    const from = queryString(req, 'from') ?? '';
    const to = queryString(req, 'to') ?? '';
    if (!/^\d{4}-\d{2}-\d{2}$/.test(from) || !/^\d{4}-\d{2}-\d{2}$/.test(to)) {
      throw new AppError(400, 'Informe from e to no formato YYYY-MM-DD');
    }
    res.json(await reportService.fairHistory(from, to));
  },

  async sales(req: Request, res: Response) {
    const from = queryString(req, 'from') ?? '';
    const to = queryString(req, 'to') ?? '';
    if (!/^\d{4}-\d{2}-\d{2}$/.test(from) || !/^\d{4}-\d{2}-\d{2}$/.test(to)) {
      throw new AppError(400, 'Informe from e to no formato YYYY-MM-DD');
    }
    res.json(await reportService.sales(from, to));
  }
};
