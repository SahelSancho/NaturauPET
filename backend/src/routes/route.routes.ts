import { Router } from 'express';
import { z } from 'zod';
import { RouteShift } from '@prisma/client';
import { routeController } from '../controllers/route.controller';
import { authenticate } from '../middlewares/auth';
import { validate } from '../middlewares/validate';
import { asyncHandler } from '../utils/async-handler';

const routeQuerySchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  shift: z.nativeEnum(RouteShift).optional(),
  format: z.enum(['json', 'csv']).optional()
});

const router = Router();

router.use(authenticate);

router.get('/', validate(routeQuerySchema, 'query'), asyncHandler(routeController.group));
router.get('/export', validate(routeQuerySchema, 'query'), asyncHandler(routeController.export));

export default router;
