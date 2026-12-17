import { Request, Response } from 'express';
import { ingredientService } from '../services/ingredient.service';
import { IngredientInput, IngredientUpdateInput } from '../schemas/ingredient.schema';
import { param } from '../utils/params';

export const ingredientController = {
  async list(_req: Request, res: Response) {
    const items = await ingredientService.list();
    res.json(items);
  },

  async getById(req: Request, res: Response) {
    const item = await ingredientService.getById(param(req, 'id'));
    res.json(item);
  },

  async create(req: Request, res: Response) {
    const item = await ingredientService.create(req.body as IngredientInput);
    res.status(201).json(item);
  },

  async update(req: Request, res: Response) {
    const item = await ingredientService.update(param(req, 'id'), req.body as IngredientUpdateInput);
    res.json(item);
  },

  async remove(req: Request, res: Response) {
    await ingredientService.remove(param(req, 'id'));
    res.status(204).send();
  }
};
