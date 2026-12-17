import { Router } from 'express';
import { clientController } from '../controllers/client.controller';
import { authenticate } from '../middlewares/auth';
import { validate } from '../middlewares/validate';
import { clientQuerySchema, clientSchema, clientUpdateSchema } from '../schemas/client.schema';
import { idParamSchema } from '../schemas/common';
import { asyncHandler } from '../utils/async-handler';

const router = Router();

router.use(authenticate);

router.get('/', validate(clientQuerySchema, 'query'), asyncHandler(clientController.list));
router.get('/:id', validate(idParamSchema, 'params'), asyncHandler(clientController.getById));
router.post('/', validate(clientSchema), asyncHandler(clientController.create));
router.put('/:id', validate(idParamSchema, 'params'), validate(clientUpdateSchema), asyncHandler(clientController.update));
router.delete('/:id', validate(idParamSchema, 'params'), asyncHandler(clientController.remove));

export default router;
