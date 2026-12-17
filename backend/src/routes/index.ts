import { Router } from 'express';
import authRoutes from './auth.routes';
import companyRoutes from './company.routes';
import clientRoutes from './client.routes';
import petRoutes from './pet.routes';
import ingredientRoutes from './ingredient.routes';
import dietRoutes from './diet.routes';
import orderRoutes from './order.routes';
import routeRoutes from './route.routes';
import labelRoutes from './label.routes';
import saleRoutes from './sale.routes';
import reportRoutes from './report.routes';

const router = Router();

router.use('/auth', authRoutes);
router.use('/company', companyRoutes);
router.use('/clients', clientRoutes);
router.use('/pets', petRoutes);
router.use('/ingredients', ingredientRoutes);
router.use('/diets', dietRoutes);
router.use('/orders', orderRoutes);
router.use('/routes', routeRoutes);
router.use('/labels', labelRoutes);
router.use('/sales', saleRoutes);
router.use('/reports', reportRoutes);

export default router;
