import type { NextFunction, Request, Response } from 'express';
import { ZodError } from 'zod';
import { env } from '../config/env.js';
import { AppError } from '../utils/AppError.js';

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void {
  if (err instanceof ZodError) {
    const errors = Object.entries(err.flatten().fieldErrors).flatMap(([field, msgs]) =>
      (msgs ?? []).map((msg) => `${field}: ${msg}`),
    );

    res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors,
    });
    return;
  }

  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      success: false,
      message: err.message,
      errors: err.details ? [String(err.details)] : [err.message],
    });
    return;
  }

  console.error('Unhandled error:', err);

  const defaultMsg = env.NODE_ENV === 'production' ? 'Internal server error' : String(err);
  res.status(500).json({
    success: false,
    message: defaultMsg,
    errors: [defaultMsg],
  });
}
