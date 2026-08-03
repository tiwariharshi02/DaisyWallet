import type { Request, Response } from 'express';
import * as notificationService from '../services/notification.service.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

/**
 * GET /api/v1/notifications
 * Retrieves all notifications for the authenticated user along with unread count.
 */
export const getNotifications = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw new AppError('Authentication required', 401, { code: 'UNAUTHORIZED' });
  }

  const result = await notificationService.getNotifications(req.user.id);

  res.json({
    success: true,
    message: 'Notifications retrieved successfully',
    data: result
  });
});

/**
 * PUT /api/v1/notifications
 * Updates user notification preference flags.
 */
export const updateNotificationPreferences = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw new AppError('Authentication required', 401, { code: 'UNAUTHORIZED' });
  }

  const preferences = await notificationService.updateNotificationPreferences(req.user.id, req.body);

  res.json({
    success: true,
    message: 'Notification preferences updated successfully',
    data: {
      preferences
    }
  });
});
