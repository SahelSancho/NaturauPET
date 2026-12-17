import { Router } from 'express';
import { dietController } from '../controllers/diet.controller';
import { authenticate } from '../middlewares/auth';
import { validate } from '../middlewares/validate';
import { dietSchema, dietUpdateSchema, petDietSchema, productionSheetQuerySchema } from '../schemas/diet.schema';
import { idParamSchema } from '../schemas/common';
import { asyncHandler } from '../utils/async-handler';

const router = Router();

router.use(authenticate);

router.get('/', asyncHandler(dietController.list));
router.get('/production-sheet', validate(productionSheetQuerySchema, 'query'), asyncHandler(dietController.productionSheet));
router.get('/assignments', asyncHandler(dietController.listPetDiets));
router.post('/assignments', validate(petDietSchema), asyncHandler(dietController.assignToPet));
router.delete('/assignments/:id', validate(idParamSchema, 'params'), asyncHandler(dietController.deactivatePetDiet));
router.get('/:id', validate(idParamSchema, 'params'), asyncHandler(dietController.getById));
router.post('/', validate(dietSchema), asyncHandler(dietController.create));
router.put('/:id', validate(idParamSchema, 'params'), validate(dietUpdateSchema), asyncHandler(dietController.update));
router.delete('/:id', validate(idParamSchema, 'params'), asyncHandler(dietController.remove));

export default router;
