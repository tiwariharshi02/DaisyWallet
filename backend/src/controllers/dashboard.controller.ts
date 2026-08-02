import type { Request, Response } from 'express';
import * as dashboardService from '../services/dashboard.service.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

/**
 * GET /api/v1/dashboard/summary
 * Retrieve dynamic dashboard stats for the logged-in user.
 */
export const getDashboardSummary = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw new AppError('Authentication required', 401, { code: 'UNAUTHORIZED' });
  }

  const summary = await dashboardService.getDashboardSummary(req.user.id);

  res.json({
    success: true,
    message: 'Dashboard summary retrieved successfully',
    data: {
      summary
    }
  });
});
