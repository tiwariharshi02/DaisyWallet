import type { Request, Response } from 'express';
import * as profileService from '../services/profile.service.js';
import type { UpdateProfileInput } from '../validators/profile.validator.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

/**
 * GET /api/v1/user/profile
 * Retrieves the logged-in user's profile.
 */
export const getProfile = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw new AppError('Authentication required', 401, { code: 'UNAUTHORIZED' });
  }

  const profile = await profileService.getProfile(req.user.id);

  res.json({
    success: true,
    message: 'User profile retrieved successfully',
    data: {
      profile,
    },
  });
});

/**
 * PUT /api/v1/user/profile
 * Updates the logged-in user's profile.
 */
export const updateProfile = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw new AppError('Authentication required', 401, { code: 'UNAUTHORIZED' });
  }

  const input = req.body as UpdateProfileInput;
  const profile = await profileService.updateProfile(req.user.id, input);

  res.json({
    success: true,
    message: 'User profile updated successfully',
    data: {
      profile,
    },
  });
});
