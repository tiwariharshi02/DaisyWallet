import { z } from 'zod';

export const createGoalSchema = z.object({
  name: z
    .string({ required_error: 'Goal name is required' })
    .trim()
    .min(1, 'Goal name cannot be empty')
    .max(120, 'Goal name cannot exceed 120 characters'),
  emoji: z
    .string()
    .trim()
    .max(10, 'Emoji cannot exceed 10 characters')
    .optional(),
  color: z
    .string({ required_error: 'Color hex code is required' })
    .trim()
    .regex(/^#[0-9A-Fa-f]{6}$/, 'Color must be a valid 6-character hex code (e.g. #F8C8DC)'),
  targetAmount: z
    .number({ required_error: 'targetAmount is required', invalid_type_error: 'targetAmount must be a number' })
    .positive('targetAmount must be greater than 0'),
  deadline: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'deadline must be in YYYY-MM-DD format')
    .nullable()
    .optional(),
});

export const updateGoalSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Goal name cannot be empty')
    .max(120, 'Goal name cannot exceed 120 characters')
    .optional(),
  emoji: z
    .string()
    .trim()
    .max(10, 'Emoji cannot exceed 10 characters')
    .optional(),
  color: z
    .string()
    .trim()
    .regex(/^#[0-9A-Fa-f]{6}$/, 'Color must be a valid 6-character hex code')
    .optional(),
  targetAmount: z
    .number({ invalid_type_error: 'targetAmount must be a number' })
    .positive('targetAmount must be greater than 0')
    .optional(),
  deadline: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'deadline must be in YYYY-MM-DD format')
    .nullable()
    .optional(),
  status: z
    .enum(['active', 'completed', 'archived'])
    .optional(),
  // Fields to add a contribution
  amount: z
    .number({ invalid_type_error: 'Savings contribution amount must be a number' })
    .positive('Savings contribution amount must be greater than 0')
    .optional(),
  note: z
    .string()
    .trim()
    .max(300, 'Note cannot exceed 300 characters')
    .optional(),
});

export const getGoalsQuerySchema = z.object({
  page: z
    .string()
    .regex(/^\d+$/, 'page must be a number')
    .transform(Number)
    .optional(),
  limit: z
    .string()
    .regex(/^\d+$/, 'limit must be a number')
    .transform(Number)
    .optional(),
  status: z
    .enum(['Active', 'Completed', 'Overdue', 'Archived'])
    .optional(),
  sortBy: z
    .enum(['deadline', 'targetAmount', 'createdAt'])
    .default('createdAt'),
  sortOrder: z
    .enum(['asc', 'desc'])
    .default('desc'),
});

export type CreateGoalInput = z.infer<typeof createGoalSchema>;
export type UpdateGoalInput = z.infer<typeof updateGoalSchema>;
export type GetGoalsQueryInput = z.infer<typeof getGoalsQuerySchema>;
