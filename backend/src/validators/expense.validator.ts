import { z } from 'zod';

const paymentMethodEnum = z.enum(['cash', 'upi', 'card', 'wallet', 'bank_transfer'], {
  errorMap: () => ({ message: 'paymentMethod must be one of: cash, upi, card, wallet, bank_transfer' }),
});

export const createExpenseSchema = z.object({
  title: z
    .string({ required_error: 'Title is required' })
    .trim()
    .min(1, 'Title cannot be empty')
    .max(120, 'Title cannot exceed 120 characters'),
  amount: z
    .number({ required_error: 'Amount is required', invalid_type_error: 'Amount must be a number' })
    .positive('Amount must be greater than 0'),
  categoryId: z
    .string({ required_error: 'categoryId is required' })
    .uuid('categoryId must be a valid UUID'),
  paymentMethod: paymentMethodEnum,
  expenseDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'expenseDate must be in YYYY-MM-DD format')
    .optional(),
  emoji: z
    .string()
    .trim()
    .max(10, 'Emoji cannot exceed 10 characters')
    .optional(),
  note: z
    .string()
    .trim()
    .max(500, 'Note cannot exceed 500 characters')
    .nullable()
    .optional(),
});

export const updateExpenseSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, 'Title cannot be empty')
    .max(120, 'Title cannot exceed 120 characters')
    .optional(),
  amount: z
    .number({ invalid_type_error: 'Amount must be a number' })
    .positive('Amount must be greater than 0')
    .optional(),
  categoryId: z
    .string()
    .uuid('categoryId must be a valid UUID')
    .optional(),
  paymentMethod: paymentMethodEnum.optional(),
  expenseDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'expenseDate must be in YYYY-MM-DD format')
    .optional(),
  emoji: z
    .string()
    .trim()
    .max(10, 'Emoji cannot exceed 10 characters')
    .optional(),
  note: z
    .string()
    .trim()
    .max(500, 'Note cannot exceed 500 characters')
    .nullable()
    .optional(),
});

export const getExpensesQuerySchema = z.object({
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
  search: z
    .string()
    .trim()
    .optional(),
  categoryId: z
    .string()
    .uuid('categoryId must be a valid UUID')
    .optional(),
  paymentMethod: paymentMethodEnum.optional(),
  startDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'startDate must be in YYYY-MM-DD format')
    .optional(),
  endDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'endDate must be in YYYY-MM-DD format')
    .optional(),
  sortBy: z
    .enum(['expenseDate', 'amount', 'createdAt'])
    .default('expenseDate'),
  sortOrder: z
    .enum(['asc', 'desc'])
    .default('desc'),
});

export type CreateExpenseInput = z.infer<typeof createExpenseSchema>;
export type UpdateExpenseInput = z.infer<typeof updateExpenseSchema>;
export type GetExpensesQueryInput = z.infer<typeof getExpensesQuerySchema>;
