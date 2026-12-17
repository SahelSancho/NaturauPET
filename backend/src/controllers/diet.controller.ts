import { Request, Response } from 'express';
import { dietService } from '../services/diet.service';
import { DietInput, DietUpdateInput, PetDietInput } from '../schemas/diet.schema';
import { param, queryString } from '../utils/params';

export const dietController = {
  async list(_req: Request, res: Response) {
    const diets = await dietService.list();
    res.json(diets);
  },

  async getById(req: Request, res: Response) {
    const diet = await dietService.getById(param(req, 'id'));
    res.json(diet);
  },

  async create(req: Request, res: Response) {
    const diet = await dietService.create(req.body as DietInput);
    res.status(201).json(diet);
  },

  async update(req: Request, res: Response) {
    const diet = await dietService.update(param(req, 'id'), req.body as DietUpdateInput);
    res.json(diet);
  },

  async remove(req: Request, res: Response) {
    await dietService.remove(param(req, 'id'));
    res.status(204).send();
  },

  async assignToPet(req: Request, res: Response) {
    const assigned = await dietService.assignToPet(req.body as PetDietInput);
    res.status(201).json(assigned);
  },

  async listPetDiets(req: Request, res: Response) {
    const items = await dietService.listPetDiets(queryString(req, 'petId'));
    res.json(items);
  },

  async deactivatePetDiet(req: Request, res: Response) {
    await dietService.deactivatePetDiet(param(req, 'id'));
    res.status(204).send();
  },

  async productionSheet(req: Request, res: Response) {
    const sheet = await dietService.productionSheet(queryString(req, 'date') ?? '');
    res.json(sheet);
  }
};
