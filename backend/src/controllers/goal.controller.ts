import type { Request, Response } from 'express';
import * as goalService from '../services/goal.service.js';
import type { CreateGoalInput, GetGoalsQueryInput, UpdateGoalInput } from '../validators/goal.validator.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

/**
 * GET /api/v1/goals
 * List savings goals with filters, custom sorting, and paginations.
 */
export const getGoals = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw new AppError('Authentication required', 401, { code: 'UNAUTHORIZED' });
  }

  const filters = req.query as unknown as GetGoalsQueryInput;
  const result = await goalService.getGoals(req.user.id, filters);

  res.json({
    success: true,
    message: 'Savings goals retrieved successfully',
    data: {
      goals: result.goals,
      pagination: result.pagination,
    },
  });
});

/**
 * POST /api/v1/goals
 * Create a new savings goal.
 */
export const createGoal = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw new AppError('Authentication required', 401, { code: 'UNAUTHORIZED' });
  }

  const input = req.body as CreateGoalInput;
  const goal = await goalService.createGoal(req.user.id, input);

  res.status(201).json({
    success: true,
    message: 'Savings goal created successfully',
    data: {
      goal,
    },
  });
});

/**
 * PUT /api/v1/goals/:id
 * Update an existing savings goal or add a contribution.
 */
export const updateGoal = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw new AppError('Authentication required', 401, { code: 'UNAUTHORIZED' });
  }

  const { id } = req.params;
  if (!id) {
    throw new AppError('Goal ID parameter is required', 400, { code: 'BAD_REQUEST' });
  }

  const input = req.body as UpdateGoalInput;
  const goal = await goalService.updateGoal(req.user.id, id, input);

  res.json({
    success: true,
    message: 'Savings goal updated successfully',
    data: {
      goal,
    },
  });
});

/**
 * DELETE /api/v1/goals/:id
 * Soft delete an existing savings goal.
 */
export const deleteGoal = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw new AppError('Authentication required', 401, { code: 'UNAUTHORIZED' });
  }

  const { id } = req.params;
  if (!id) {
    throw new AppError('Goal ID parameter is required', 400, { code: 'BAD_REQUEST' });
  }

  await goalService.deleteGoal(req.user.id, id);

  res.json({
    success: true,
    message: 'Savings goal deleted successfully',
    data: null,
  });
});
