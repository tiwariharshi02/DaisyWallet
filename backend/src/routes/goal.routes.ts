import { Router } from 'express';
import * as goalController from '../controllers/goal.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { validate } from '../middleware/validate.js';
import { createGoalSchema, getGoalsQuerySchema, updateGoalSchema } from '../validators/goal.validator.js';

const router = Router();

// Protect all goals endpoints
router.use(authenticate);

router.get('/', validate(getGoalsQuerySchema, 'query'), goalController.getGoals);
router.post('/', validate(createGoalSchema, 'body'), goalController.createGoal);
router.put('/:id', validate(updateGoalSchema, 'body'), goalController.updateGoal);
router.delete('/:id', goalController.deleteGoal);

export default router;
