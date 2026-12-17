import { Router } from 'express';
import { ingredientController } from '../controllers/ingredient.controller';
import { authenticate } from '../middlewares/auth';
import { validate } from '../middlewares/validate';
import { ingredientSchema, ingredientUpdateSchema } from '../schemas/ingredient.schema';
import { idParamSchema } from '../schemas/common';
import { asyncHandler } from '../utils/async-handler';

const router = Router();

router.use(authenticate);

router.get('/', asyncHandler(ingredientController.list));
router.get('/:id', validate(idParamSchema, 'params'), asyncHandler(ingredientController.getById));
router.post('/', validate(ingredientSchema), asyncHandler(ingredientController.create));
router.put('/:id', validate(idParamSchema, 'params'), validate(ingredientUpdateSchema), asyncHandler(ingredientController.update));
router.delete('/:id', validate(idParamSchema, 'params'), asyncHandler(ingredientController.remove));

export default router;
