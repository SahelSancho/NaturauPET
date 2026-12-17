import { Request, Response } from 'express';
import { labelService } from '../services/label.service';
import { param, queryString } from '../utils/params';

export const labelController = {
  async byOrder(req: Request, res: Response) {
    const label = await labelService.byOrder(param(req, 'id'));
    res.json(label);
  },

  async byDate(req: Request, res: Response) {
    const labels = await labelService.byDate(queryString(req, 'date') ?? '');
    res.json(labels);
  }
};
