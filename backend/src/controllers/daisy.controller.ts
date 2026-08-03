import type { Request, Response } from 'express';
import * as daisyService from '../services/daisy.service.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

/**
 * POST /api/v1/daisy/chat
 * Sends a message prompt to the Daisy chatbot.
 */
export const daisyChat = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw new AppError('Authentication required', 401, { code: 'UNAUTHORIZED' });
  }

  const { message } = req.body;
  const result = await daisyService.handleDaisyChat(req.user.id, message);

  res.json({
    success: true,
    message: 'Chat reply generated successfully.',
    data: result
  });
});

/**
 * POST /api/v1/daisy/affordability
 * Calculates a dynamic verdict on whether the user can afford a purchase item.
 */
export const daisyAffordability = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw new AppError('Authentication required', 401, { code: 'UNAUTHORIZED' });
  }

  const result = await daisyService.processAffordabilityCheck(req.user.id, req.body);

  res.json({
    success: true,
    message: 'Affordability calculated successfully.',
    data: result
  });
});
