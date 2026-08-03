import { Router } from 'express';
import authRoutes from './auth.routes.js';
import healthRoutes from './health.routes.js';
import profileRoutes from './profile.routes.js';
import expenseRoutes from './expense.routes.js';
import goalRoutes from './goal.routes.js';
import dashboardRoutes from './dashboard.routes.js';
import analyticsRoutes from './analytics.routes.js';
import reportRoutes from './report.routes.js';
import personalityRoutes from './personality.routes.js';
import achievementRoutes from './achievement.routes.js';
import notificationRoutes from './notification.routes.js';
import daisyRoutes from './daisy.routes.js';

const router = Router();

router.use('/health', healthRoutes);
router.use('/auth', authRoutes);
router.use('/user/profile', profileRoutes);
router.use('/expenses', expenseRoutes);
router.use('/goals', goalRoutes);
router.use('/dashboard', dashboardRoutes);
router.use('/analytics', analyticsRoutes);
router.use('/report', reportRoutes);
router.use('/personality', personalityRoutes);
router.use('/achievements', achievementRoutes);
router.use('/notifications', notificationRoutes);
router.use('/daisy', daisyRoutes);

export default router;
