import { Request, Response } from 'express';
import { companyService } from '../services/company.service';
import { CompanyInput, CompanyUpdateInput } from '../schemas/company.schema';
import { param } from '../utils/params';

export const companyController = {
  async get(_req: Request, res: Response) {
    const company = await companyService.get();
    res.json(company);
  },

  async create(req: Request, res: Response) {
    const company = await companyService.create(req.body as CompanyInput);
    res.status(201).json(company);
  },

  async update(req: Request, res: Response) {
    const company = await companyService.update(param(req, 'id'), req.body as CompanyUpdateInput);
    res.json(company);
  },

  async remove(req: Request, res: Response) {
    await companyService.remove(param(req, 'id'));
    res.status(204).send();
  }
};
