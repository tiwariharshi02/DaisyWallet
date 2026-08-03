import type { Request, Response } from 'express';
import * as reportService from '../services/report.service.js';
import * as achievementService from '../services/achievement.service.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

/**
 * GET /api/v1/report/monthly
 * Retrieves the dynamically calculated monthly financial report.
 */
export const getMonthlyReport = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw new AppError('Authentication required', 401, { code: 'UNAUTHORIZED' });
  }

  const report = await reportService.getMonthlyReport(req.user.id);

  res.json({
    success: true,
    message: 'Monthly financial report retrieved successfully',
    data: {
      report
    }
  });
});

/**
 * GET /api/v1/personality
 * Retrieves the dynamically calculated financial personality details.
 */
export const getFinancialPersonality = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw new AppError('Authentication required', 401, { code: 'UNAUTHORIZED' });
  }

  const personality = await reportService.getFinancialPersonality(req.user.id);

  res.json({
    success: true,
    message: 'Financial personality retrieved successfully',
    data: {
      personality
    }
  });
});

/**
 * GET /api/v1/achievements
 * Retrieves the dynamic achievements list.
 */
export const getAchievements = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw new AppError('Authentication required', 401, { code: 'UNAUTHORIZED' });
  }

  const achievements = await achievementService.calculateAchievements(req.user.id);

  res.json({
    success: true,
    message: 'Achievements list retrieved successfully',
    data: {
      achievements
    }
  });
});
