import { Router } from 'express';
import { orderController } from '../controllers/order.controller';
import { authenticate } from '../middlewares/auth';
import { validate } from '../middlewares/validate';
import { orderQuerySchema, orderSchema, orderStatusSchema, orderUpdateSchema } from '../schemas/order.schema';
import { dateQuerySchema, idParamSchema } from '../schemas/common';
import { asyncHandler } from '../utils/async-handler';

const router = Router();

router.use(authenticate);

router.get('/', validate(orderQuerySchema, 'query'), asyncHandler(orderController.list));
router.get('/fair', validate(dateQuerySchema, 'query'), asyncHandler(orderController.fair));
router.get('/:id', validate(idParamSchema, 'params'), asyncHandler(orderController.getById));
router.post('/', validate(orderSchema), asyncHandler(orderController.create));
router.patch('/:id/status', validate(idParamSchema, 'params'), validate(orderStatusSchema), asyncHandler(orderController.updateStatus));
router.put('/:id', validate(idParamSchema, 'params'), validate(orderUpdateSchema), asyncHandler(orderController.update));
router.delete('/:id', validate(idParamSchema, 'params'), asyncHandler(orderController.remove));

export default router;
