import { Router } from 'express';
import authRoutes from './auth.routes.js';
import healthRoutes from './health.routes.js';
import profileRoutes from './profile.routes.js';
import expenseRoutes from './expense.routes.js';
import goalRoutes from './goal.routes.js';

const router = Router();

router.use('/health', healthRoutes);
router.use('/auth', authRoutes);
router.use('/user/profile', profileRoutes);
router.use('/expenses', expenseRoutes);
router.use('/goals', goalRoutes);

export default router;
