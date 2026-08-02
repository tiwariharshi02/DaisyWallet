import { supabaseAdmin } from '../config/supabase.js';
import type { Expense, PaginatedExpensesResponse, PaymentMethod } from '../types/expense.js';
import type { CreateExpenseInput, UpdateExpenseInput } from '../validators/expense.validator.js';
import { AppError } from '../utils/AppError.js';

export interface DbExpenseRow {
  id: string;
  user_id: string;
  category_id: string;
  emoji: string;
  title: string;
  note: string | null;
  amount: number | string;
  payment_method: string;
  expense_date: string;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
  category?: {
    id: string;
    name: string;
    emoji: string;
    color: string;
  };
}

export function mapDbRowToExpense(row: DbExpenseRow): Expense {
  if (!row.category) {
    throw new AppError('Category data is missing from joined result', 500, { code: 'DATA_INTEGRITY_ERROR' });
  }

  return {
    id: row.id,
    title: row.title,
    amount: Number(row.amount),
    note: row.note || null,
    emoji: row.emoji,
    paymentMethod: row.payment_method as PaymentMethod,
    expenseDate: row.expense_date,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    category: {
      id: row.category.id,
      name: row.category.name,
      emoji: row.category.emoji,
      color: row.category.color,
    },
  };
}

/**
 * Fetch expenses list with pagination, search, category filter, payment method, date ranges, and custom sorting.
 * Calculates spent metrics alongside list.
 */
export async function getExpenses(
  userId: string,
  filters: {
    page?: number;
    limit?: number;
    search?: string;
    categoryId?: string;
    paymentMethod?: PaymentMethod;
    startDate?: string;
    endDate?: string;
    sortBy?: 'expenseDate' | 'amount' | 'createdAt';
    sortOrder?: 'asc' | 'desc';
  }
): Promise<PaginatedExpensesResponse> {
  const page = filters.page && filters.page > 0 ? filters.page : 1;
  const limit = filters.limit && filters.limit > 0 ? filters.limit : 20;
  const from = (page - 1) * limit;
  const to = from + limit - 1;

  // 1. Build list query
  let query = supabaseAdmin
    .from('expenses')
    .select('*, category:expense_categories(id, name, emoji, color)', { count: 'exact' })
    .eq('user_id', userId)
    .is('deleted_at', null);

  if (filters.search) {
    query = query.ilike('title', `%${filters.search}%`);
  }

  if (filters.categoryId) {
    query = query.eq('category_id', filters.categoryId);
  }

  if (filters.paymentMethod) {
    query = query.eq('payment_method', filters.paymentMethod);
  }

  if (filters.startDate) {
    query = query.gte('expense_date', filters.startDate);
  }

  if (filters.endDate) {
    query = query.lte('expense_date', filters.endDate);
  }

  // Handle dynamic sorting mapping
  const orderCol =
    filters.sortBy === 'amount'
      ? 'amount'
      : filters.sortBy === 'createdAt'
      ? 'created_at'
      : 'expense_date';
  const ascending = filters.sortOrder === 'asc';

  query = query.order(orderCol, { ascending }).order('created_at', { ascending: false });

  // Apply pagination range
  query = query.range(from, to);

  // 2. Fetch both list and all-active rows in parallel for summary
  const [listResult, summaryResult] = await Promise.all([
    query,
    supabaseAdmin
      .from('expenses')
      .select('amount, expense_date')
      .eq('user_id', userId)
      .is('deleted_at', null),
  ]);

  if (listResult.error) {
    throw new AppError('Failed to fetch expenses', 500, {
      code: 'EXPENSES_FETCH_FAILED',
      details: listResult.error.message,
    });
  }

  if (summaryResult.error) {
    throw new AppError('Failed to calculate expenses summary', 500, {
      code: 'EXPENSES_SUMMARY_FAILED',
      details: summaryResult.error.message,
    });
  }

  const totalCount = listResult.count ?? 0;
  const totalPages = Math.ceil(totalCount / limit);
  const expenses = (listResult.data || []).map((row: any) => mapDbRowToExpense(row as DbExpenseRow));

  // 3. Compute dynamic summary statistics
  let totalSpent = 0;
  let monthlySpent = 0;
  const transactionCount = summaryResult.data?.length ?? 0;

  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth() + 1;

  if (summaryResult.data) {
    for (const row of summaryResult.data) {
      const amt = Number(row.amount);
      totalSpent += amt;

      const dateParts = String(row.expense_date).split('-');
      const expYear = Number(dateParts[0]);
      const expMonth = Number(dateParts[1]);

      if (expYear === currentYear && expMonth === currentMonth) {
        monthlySpent += amt;
      }
    }
  }

  return {
    expenses,
    summary: {
      totalSpent,
      monthlySpent,
      transactionCount,
    },
    pagination: {
      page,
      limit,
      totalCount,
      totalPages,
    },
  };
}

/**
 * Log a new expense transaction.
 */
export async function createExpense(userId: string, input: CreateExpenseInput): Promise<Expense> {
  // Validate category existence and ownership (system default or user-owned)
  const { data: catData, error: catError } = await supabaseAdmin
    .from('expense_categories')
    .select('id, user_id')
    .eq('id', input.categoryId)
    .is('deleted_at', null)
    .single();

  if (catError || !catData) {
    throw new AppError('Invalid categoryId: category not found', 400, { code: 'INVALID_CATEGORY' });
  }

  if (catData.user_id && catData.user_id !== userId) {
    throw new AppError('Invalid categoryId: unauthorized access', 400, { code: 'INVALID_CATEGORY' });
  }

  const dbData = {
    user_id: userId,
    category_id: input.categoryId,
    title: input.title,
    amount: input.amount,
    emoji: input.emoji || '📌',
    note: input.note || '',
    payment_method: input.paymentMethod,
    expense_date: input.expenseDate || new Date().toISOString().split('T')[0],
  };

  const { data, error } = await supabaseAdmin
    .from('expenses')
    .insert(dbData)
    .select('*, category:expense_categories(id, name, emoji, color)')
    .single();

  if (error || !data) {
    throw new AppError('Failed to create expense transaction', 500, {
      code: 'EXPENSE_CREATION_FAILED',
      details: error?.message,
    });
  }

  return mapDbRowToExpense(data as DbExpenseRow);
}

/**
 * Update an existing expense row.
 */
export async function updateExpense(userId: string, id: string, input: UpdateExpenseInput): Promise<Expense> {
  // Verify ownership
  const { data: existing, error: findError } = await supabaseAdmin
    .from('expenses')
    .select('id')
    .eq('id', id)
    .eq('user_id', userId)
    .is('deleted_at', null)
    .single();

  if (findError || !existing) {
    throw new AppError('Expense not found', 404, { code: 'EXPENSE_NOT_FOUND' });
  }

  // Validate category if updating category_id
  if (input.categoryId) {
    const { data: catData, error: catError } = await supabaseAdmin
      .from('expense_categories')
      .select('id, user_id')
      .eq('id', input.categoryId)
      .is('deleted_at', null)
      .single();

    if (catError || !catData) {
      throw new AppError('Invalid categoryId: category not found', 400, { code: 'INVALID_CATEGORY' });
    }

    if (catData.user_id && catData.user_id !== userId) {
      throw new AppError('Invalid categoryId: unauthorized access', 400, { code: 'INVALID_CATEGORY' });
    }
  }

  const dbData: Record<string, any> = {
    updated_at: new Date().toISOString(),
  };

  if (input.title !== undefined) dbData.title = input.title;
  if (input.amount !== undefined) dbData.amount = input.amount;
  if (input.categoryId !== undefined) dbData.category_id = input.categoryId;
  if (input.paymentMethod !== undefined) dbData.payment_method = input.paymentMethod;
  if (input.emoji !== undefined) dbData.emoji = input.emoji;
  if (input.note !== undefined) dbData.note = input.note || '';
  if (input.expenseDate !== undefined) dbData.expense_date = input.expenseDate;

  const { data, error } = await supabaseAdmin
    .from('expenses')
    .update(dbData)
    .eq('id', id)
    .eq('user_id', userId)
    .select('*, category:expense_categories(id, name, emoji, color)')
    .single();

  if (error || !data) {
    throw new AppError('Failed to update expense transaction', 500, {
      code: 'EXPENSE_UPDATE_FAILED',
      details: error?.message,
    });
  }

  return mapDbRowToExpense(data as DbExpenseRow);
}

/**
 * Soft delete an expense row by setting deleted_at = NOW().
 */
export async function deleteExpense(userId: string, id: string): Promise<void> {
  const { data: existing, error: findError } = await supabaseAdmin
    .from('expenses')
    .select('id')
    .eq('id', id)
    .eq('user_id', userId)
    .is('deleted_at', null)
    .single();

  if (findError || !existing) {
    throw new AppError('Expense not found', 404, { code: 'EXPENSE_NOT_FOUND' });
  }

  const { error } = await supabaseAdmin
    .from('expenses')
    .update({ deleted_at: new Date().toISOString() })
    .eq('id', id)
    .eq('user_id', userId);

  if (error) {
    throw new AppError('Failed to delete expense transaction', 500, {
      code: 'EXPENSE_DELETION_FAILED',
      details: error.message,
    });
  }
}
