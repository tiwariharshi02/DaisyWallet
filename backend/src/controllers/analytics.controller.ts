import type { Request, Response } from 'express';
import * as analyticsService from '../services/analytics.service.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

/**
 * GET /api/v1/analytics/spending
 * Retrieve dynamic spending analytics stats for the logged-in user.
 */
export const getSpendingAnalytics = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw new AppError('Authentication required', 401, { code: 'UNAUTHORIZED' });
  }

  const analytics = await analyticsService.getSpendingAnalytics(req.user.id);

  res.json({
    success: true,
    message: 'Spending analytics retrieved successfully',
    data: {
      analytics
    }
  });
});
