import { Router } from 'express';
import { petController } from '../controllers/pet.controller';
import { authenticate } from '../middlewares/auth';
import { validate } from '../middlewares/validate';
import { petQuerySchema, petSchema, petUpdateSchema } from '../schemas/pet.schema';
import { idParamSchema } from '../schemas/common';
import { asyncHandler } from '../utils/async-handler';

const router = Router();

router.use(authenticate);

router.get('/', validate(petQuerySchema, 'query'), asyncHandler(petController.list));
router.get('/:id/orders', validate(idParamSchema, 'params'), asyncHandler(petController.orderHistory));
router.get('/:id/finance', validate(idParamSchema, 'params'), asyncHandler(petController.financialHistory));
router.get('/:id', validate(idParamSchema, 'params'), asyncHandler(petController.getById));
router.post('/', validate(petSchema), asyncHandler(petController.create));
router.put('/:id', validate(idParamSchema, 'params'), validate(petUpdateSchema), asyncHandler(petController.update));
router.delete('/:id', validate(idParamSchema, 'params'), asyncHandler(petController.remove));

export default router;
