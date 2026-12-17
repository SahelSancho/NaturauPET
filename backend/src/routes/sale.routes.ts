import { Router } from 'express';
import { saleController } from '../controllers/sale.controller';
import { authenticate } from '../middlewares/auth';
import { validate } from '../middlewares/validate';
import { saleQuerySchema, saleSchema, saleUpdateSchema } from '../schemas/sale.schema';
import { idParamSchema } from '../schemas/common';
import { asyncHandler } from '../utils/async-handler';

const router = Router();

router.use(authenticate);

router.get('/', validate(saleQuerySchema, 'query'), asyncHandler(saleController.list));
router.get('/:id', validate(idParamSchema, 'params'), asyncHandler(saleController.getById));
router.post('/', validate(saleSchema), asyncHandler(saleController.create));
router.put('/:id', validate(idParamSchema, 'params'), validate(saleUpdateSchema), asyncHandler(saleController.update));
router.delete('/:id', validate(idParamSchema, 'params'), asyncHandler(saleController.remove));

export default router;
