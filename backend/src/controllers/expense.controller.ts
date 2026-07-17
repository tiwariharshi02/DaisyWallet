import type { Request, Response } from 'express';
import * as expenseService from '../services/expense.service.js';
import type { CreateExpenseInput, GetExpensesQueryInput, UpdateExpenseInput } from '../validators/expense.validator.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

/**
 * GET /api/v1/expenses
 * Query transactions with pagination, filters, and custom sorting.
 */
export const getExpenses = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw new AppError('Authentication required', 401, { code: 'UNAUTHORIZED' });
  }

  const filters = req.query as unknown as GetExpensesQueryInput;
  const result = await expenseService.getExpenses(req.user.id, filters);

  res.json({
    success: true,
    message: 'Expenses retrieved successfully',
    data: {
      expenses: result.expenses,
      summary: result.summary,
      pagination: result.pagination,
    },
  });
});

/**
 * POST /api/v1/expenses
 * Log a new expense transaction.
 */
export const createExpense = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw new AppError('Authentication required', 401, { code: 'UNAUTHORIZED' });
  }

  const input = req.body as CreateExpenseInput;
  const expense = await expenseService.createExpense(req.user.id, input);

  res.status(201).json({
    success: true,
    message: 'Expense transaction created successfully',
    data: {
      expense,
    },
  });
});

/**
 * PUT /api/v1/expenses/:id
 * Update an existing expense transaction.
 */
export const updateExpense = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw new AppError('Authentication required', 401, { code: 'UNAUTHORIZED' });
  }

  const { id } = req.params;
  if (!id) {
    throw new AppError('Expense ID parameter is required', 400, { code: 'BAD_REQUEST' });
  }

  const input = req.body as UpdateExpenseInput;
  const expense = await expenseService.updateExpense(req.user.id, id, input);

  res.json({
    success: true,
    message: 'Expense transaction updated successfully',
    data: {
      expense,
    },
  });
});

/**
 * DELETE /api/v1/expenses/:id
 * Soft delete an expense transaction.
 */
export const deleteExpense = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw new AppError('Authentication required', 401, { code: 'UNAUTHORIZED' });
  }

  const { id } = req.params;
  if (!id) {
    throw new AppError('Expense ID parameter is required', 400, { code: 'BAD_REQUEST' });
  }

  await expenseService.deleteExpense(req.user.id, id);

  res.json({
    success: true,
    message: 'Expense transaction deleted successfully',
    data: null,
  });
});
