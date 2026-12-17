import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { authController } from '../controllers/auth.controller';
import { authenticate, authorize } from '../middlewares/auth';
import { validate } from '../middlewares/validate';
import { loginSchema, registerSchema } from '../schemas/auth.schema';
import { asyncHandler } from '../utils/async-handler';

const router = Router();

// Somente ADMIN cria usuários; o primeiro ADMIN vem do seed.
router.post('/register', authenticate, authorize('ADMIN'), validate(registerSchema), asyncHandler(authController.register));
// Freio contra força bruta: 10 falhas a cada 15 minutos por IP.
router.post('/login', rateLimit({ windowMs: 15 * 60 * 1000, limit: 10, skipSuccessfulRequests: true }), validate(loginSchema), asyncHandler(authController.login));
router.get('/me', authenticate, asyncHandler(authController.me));
router.get('/users', authenticate, authorize('ADMIN'), asyncHandler(authController.listUsers));

export default router;
