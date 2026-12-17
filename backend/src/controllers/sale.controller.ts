import { Request, Response } from 'express';
import { saleService } from '../services/sale.service';
import { SaleInput, SaleUpdateInput } from '../schemas/sale.schema';
import { param } from '../utils/params';

export const saleController = {
  async list(req: Request, res: Response) {
    const result = await saleService.list(req.query as never);
    res.json(result);
  },

  async getById(req: Request, res: Response) {
    const sale = await saleService.getById(param(req, 'id'));
    res.json(sale);
  },

  async create(req: Request, res: Response) {
    const sale = await saleService.create(req.body as SaleInput);
    res.status(201).json(sale);
  },

  async update(req: Request, res: Response) {
    const sale = await saleService.update(param(req, 'id'), req.body as SaleUpdateInput);
    res.json(sale);
  },

  async remove(req: Request, res: Response) {
    await saleService.remove(param(req, 'id'));
    res.status(204).send();
  }
};
