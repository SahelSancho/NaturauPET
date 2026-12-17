import { Request, Response } from 'express';
import { authService } from '../services/auth.service';
import { LoginInput, RegisterInput } from '../schemas/auth.schema';

export const authController = {
  async register(req: Request, res: Response) {
    const result = await authService.register(req.body as RegisterInput);
    res.status(201).json(result);
  },

  async login(req: Request, res: Response) {
    const result = await authService.login(req.body as LoginInput);
    res.json(result);
  },

  async me(req: Request, res: Response) {
    const user = await authService.me(req.user!.id);
    res.json(user);
  },

  async listUsers(_req: Request, res: Response) {
    const users = await authService.listUsers();
    res.json(users);
  }
};
