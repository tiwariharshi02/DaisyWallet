import type { Request, Response } from 'express';
import * as authService from '../services/auth.service.js';
import type { LoginInput, SignupInput } from '../validators/auth.validator.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const signup = asyncHandler(async (req: Request, res: Response) => {
  const input = req.body as SignupInput;
  const result = await authService.signup(input);

  const message = result.session.accessToken
    ? 'Account created successfully'
    : 'Account created. Please check your email to confirm your account.';

  res.status(201).json({
    success: true,
    data: result,
    message,
  });
});

export const login = asyncHandler(async (req: Request, res: Response) => {
  const input = req.body as LoginInput;
  const result = await authService.login(input);

  res.json({
    success: true,
    data: result,
    message: 'Logged in successfully',
  });
});

export const logout = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw new AppError('Authentication required', 401, { code: 'UNAUTHORIZED' });
  }

  await authService.logout(req.user.id);

  res.json({
    success: true,
    data: null,
    message: 'Logged out successfully',
  });
});

export const me = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw new AppError('Authentication required', 401, { code: 'UNAUTHORIZED' });
  }

  res.json({
    success: true,
    message: 'Current user retrieved successfully',
    data: {
      user: authService.getCurrentUser(req.user),
    },
  });
});
