import { Request, Response } from 'express';
import { petService } from '../services/pet.service';
import { PetInput, PetUpdateInput } from '../schemas/pet.schema';
import { param } from '../utils/params';

export const petController = {
  async list(req: Request, res: Response) {
    const result = await petService.list(req.query as never);
    res.json(result);
  },

  async getById(req: Request, res: Response) {
    const pet = await petService.getById(param(req, 'id'));
    res.json(pet);
  },

  async create(req: Request, res: Response) {
    const pet = await petService.create(req.body as PetInput);
    res.status(201).json(pet);
  },

  async update(req: Request, res: Response) {
    const pet = await petService.update(param(req, 'id'), req.body as PetUpdateInput);
    res.json(pet);
  },

  async remove(req: Request, res: Response) {
    await petService.remove(param(req, 'id'));
    res.status(204).send();
  },

  async orderHistory(req: Request, res: Response) {
    const history = await petService.orderHistory(param(req, 'id'));
    res.json(history);
  },

  async financialHistory(req: Request, res: Response) {
    const history = await petService.financialHistory(param(req, 'id'));
    res.json(history);
  }
};
