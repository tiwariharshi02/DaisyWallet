import { Router } from 'express';
import * as daisyController from '../controllers/daisy.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { validate } from '../middleware/validate.js';
import { chatMessageSchema, affordabilitySchema } from '../validators/daisy.validator.js';

const router = Router();

router.use(authenticate);

router.post('/chat', validate(chatMessageSchema), daisyController.daisyChat);
router.post('/affordability', validate(affordabilitySchema), daisyController.daisyAffordability);

export default router;
