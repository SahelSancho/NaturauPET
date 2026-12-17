import { Router } from 'express';
import { companyController } from '../controllers/company.controller';
import { authenticate, authorize } from '../middlewares/auth';
import { validate } from '../middlewares/validate';
import { companySchema, companyUpdateSchema } from '../schemas/company.schema';
import { idParamSchema } from '../schemas/common';
import { asyncHandler } from '../utils/async-handler';

const router = Router();

router.use(authenticate);

router.get('/', asyncHandler(companyController.get));
router.post('/', authorize('ADMIN'), validate(companySchema), asyncHandler(companyController.create));
router.put('/:id', authorize('ADMIN'), validate(idParamSchema, 'params'), validate(companyUpdateSchema), asyncHandler(companyController.update));
router.delete('/:id', authorize('ADMIN'), validate(idParamSchema, 'params'), asyncHandler(companyController.remove));

export default router;
