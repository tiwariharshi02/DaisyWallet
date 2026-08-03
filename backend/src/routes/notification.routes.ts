import { Router } from 'express';
import * as notificationController from '../controllers/notification.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { validate } from '../middleware/validate.js';
import { updateNotificationPreferencesSchema } from '../validators/notification.validator.js';

const router = Router();

router.use(authenticate);

router.get('/', notificationController.getNotifications);
router.put('/', validate(updateNotificationPreferencesSchema), notificationController.updateNotificationPreferences);

export default router;
