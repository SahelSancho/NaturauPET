import { Router } from 'express';
import { reportController } from '../controllers/report.controller';
import { authenticate } from '../middlewares/auth';
import { asyncHandler } from '../utils/async-handler';

const router = Router();

router.use(authenticate);

router.get('/production/daily', asyncHandler(reportController.daily));
router.get('/production/monthly', asyncHandler(reportController.monthly));
router.get('/fair', asyncHandler(reportController.fairHistory));
router.get('/sales', asyncHandler(reportController.sales));

export default router;
