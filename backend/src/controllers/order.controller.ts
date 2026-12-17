import { Request, Response } from 'express';
import { OrderStatus } from '@prisma/client';
import { orderService } from '../services/order.service';
import { OrderInput, OrderUpdateInput } from '../schemas/order.schema';
import { param, queryString } from '../utils/params';

export const orderController = {
  async list(req: Request, res: Response) {
    const result = await orderService.list(req.query as never);
    res.json(result);
  },

  async getById(req: Request, res: Response) {
    const order = await orderService.getById(param(req, 'id'));
    res.json(order);
  },

  async create(req: Request, res: Response) {
    const order = await orderService.create(req.body as OrderInput);
    res.status(201).json(order);
  },

  async update(req: Request, res: Response) {
    const order = await orderService.update(param(req, 'id'), req.body as OrderUpdateInput);
    res.json(order);
  },

  async updateStatus(req: Request, res: Response) {
    const order = await orderService.updateStatus(param(req, 'id'), req.body.status as OrderStatus);
    res.json(order);
  },

  async remove(req: Request, res: Response) {
    await orderService.remove(param(req, 'id'));
    res.status(204).send();
  },

  async fair(req: Request, res: Response) {
    const fair = await orderService.calculateFair(queryString(req, 'date') ?? '');
    res.json(fair);
  }
};
