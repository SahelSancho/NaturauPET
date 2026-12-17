import { Router } from 'express';
import { labelController } from '../controllers/label.controller';
import { authenticate } from '../middlewares/auth';
import { validate } from '../middlewares/validate';
import { dateQuerySchema, idParamSchema } from '../schemas/common';
import { asyncHandler } from '../utils/async-handler';

const router = Router();

router.use(authenticate);

router.get('/', validate(dateQuerySchema, 'query'), asyncHandler(labelController.byDate));
router.get('/:id', validate(idParamSchema, 'params'), asyncHandler(labelController.byOrder));

export default router;
