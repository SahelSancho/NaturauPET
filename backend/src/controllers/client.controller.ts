import { Request, Response } from 'express';
import { clientService } from '../services/client.service';
import { ClientInput, ClientUpdateInput } from '../schemas/client.schema';
import { param } from '../utils/params';

export const clientController = {
  async list(req: Request, res: Response) {
    const result = await clientService.list(req.query as never);
    res.json(result);
  },

  async getById(req: Request, res: Response) {
    const client = await clientService.getById(param(req, 'id'));
    res.json(client);
  },

  async create(req: Request, res: Response) {
    const client = await clientService.create(req.body as ClientInput);
    res.status(201).json(client);
  },

  async update(req: Request, res: Response) {
    const client = await clientService.update(param(req, 'id'), req.body as ClientUpdateInput);
    res.json(client);
  },

  async remove(req: Request, res: Response) {
    await clientService.remove(param(req, 'id'));
    res.status(204).send();
  }
};
