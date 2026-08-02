import { supabaseAdmin } from '../config/supabase.js';
import type { SpendingAnalytics, CategoryBreakdown, WeeklySpendingTrend, MonthlySpendingTrend, PaymentMethodBreakdown } from '../types/analytics.js';
import { mapDbRowToExpense } from './expense.service.js';
import { AppError } from '../utils/AppError.js';

/**
 * Calculate dynamic spending analytics for the user.
 */
export async function getSpendingAnalytics(userId: string): Promise<SpendingAnalytics> {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth() + 1;
  const currentDay = now.getDate();

  const lastDayOfMonth = new Date(year, month, 0).getDate();

  const startOfMonthStr = `${year}-${String(month).padStart(2, '0')}-01`;
  const endOfMonthStr = `${year}-${String(month).padStart(2, '0')}-${String(lastDayOfMonth).padStart(2, '0')}`;

  const startOfYearStr = `${year}-01-01`;
  const endOfYearStr = `${year}-12-31`;

  const startOfMonthTimestamp = new Date(year, month - 1, 1).toISOString();
  const endOfMonthTimestamp = new Date(year, month, 0, 23, 59, 59, 999).toISOString();

  // Execute database queries in parallel
  const [
    expensesThisMonthResult,
    expensesThisYearResult,
    goalsResult,
    contributionsResult
  ] = await Promise.all([
    supabaseAdmin
      .from('expenses')
      .select('*, category:expense_categories(id, name, emoji, color)')
      .eq('user_id', userId)
      .is('deleted_at', null)
      .gte('expense_date', startOfMonthStr)
      .lte('expense_date', endOfMonthStr),
    supabaseAdmin
      .from('expenses')
      .select('*, category:expense_categories(id, name, emoji, color)')
      .eq('user_id', userId)
      .is('deleted_at', null)
      .gte('expense_date', startOfYearStr)
      .lte('expense_date', endOfYearStr),
    supabaseAdmin
      .from('savings_goals')
      .select('id, target_amount, saved_amount, status')
      .eq('user_id', userId)
      .is('deleted_at', null),
    supabaseAdmin
      .from('goal_contributions')
      .select('amount')
      .eq('user_id', userId)
      .gte('contributed_at', startOfMonthTimestamp)
      .lte('contributed_at', endOfMonthTimestamp)
  ]);

  if (expensesThisMonthResult.error) {
    throw new AppError('Failed to fetch monthly expenses for analytics', 500, {
      code: 'EXPENSES_FETCH_FAILED',
      details: expensesThisMonthResult.error.message
    });
  }

  if (expensesThisYearResult.error) {
    throw new AppError('Failed to fetch yearly expenses for analytics', 500, {
      code: 'EXPENSES_FETCH_FAILED',
      details: expensesThisYearResult.error.message
    });
  }

  if (goalsResult.error) {
    throw new AppError('Failed to fetch savings goals for analytics', 500, {
      code: 'GOALS_FETCH_FAILED',
      details: goalsResult.error.message
    });
  }

  if (contributionsResult.error) {
    throw new AppError('Failed to fetch contributions for analytics', 500, {
      code: 'CONTRIBUTIONS_FETCH_FAILED',
      details: contributionsResult.error.message
    });
  }

  const monthlyExpenses = expensesThisMonthResult.data || [];
  const yearlyExpenses = expensesThisYearResult.data || [];
  const totalSpentThisMonth = monthlyExpenses.reduce((sum, e) => sum + Number(e.amount), 0);

  // 1. Category Analytics
  const categoryMap = new Map<string, { category: any; spent: number }>();
  for (const row of monthlyExpenses) {
    if (row.category) {
      const catId = row.category.id;
      const amount = Number(row.amount);
      const existing = categoryMap.get(catId);
      if (existing) {
        existing.spent += amount;
      } else {
        categoryMap.set(catId, { category: row.category, spent: amount });
      }
    }
  }

  const categoryBreakdown: CategoryBreakdown[] = Array.from(categoryMap.values()).map((val) => ({
    category: {
      id: val.category.id,
      name: val.category.name,
      emoji: val.category.emoji,
      color: val.category.color
    },
    spent: Number(val.spent.toFixed(2)),
    percentage: totalSpentThisMonth > 0
      ? Number(((val.spent / totalSpentThisMonth) * 100).toFixed(2))
      : 0
  })).sort((a, b) => b.spent - a.spent);

  // 2. Weekly Spending Trend (current month split into 7-day buckets)
  const weeklyTotals: [number, number, number, number] = [0, 0, 0, 0]; // Weeks 1, 2, 3, 4
  for (const row of monthlyExpenses) {
    const day = new Date(row.expense_date).getDate();
    const amount = Number(row.amount);
    if (day <= 7) weeklyTotals[0] = (weeklyTotals[0] ?? 0) + amount;
    else if (day <= 14) weeklyTotals[1] = (weeklyTotals[1] ?? 0) + amount;
    else if (day <= 21) weeklyTotals[2] = (weeklyTotals[2] ?? 0) + amount;
    else weeklyTotals[3] = (weeklyTotals[3] ?? 0) + amount;
  }

  const weeklySpendingTrend: WeeklySpendingTrend[] = [
    { week: 'Week 1', spent: Number((weeklyTotals[0] ?? 0).toFixed(2)) },
    { week: 'Week 2', spent: Number((weeklyTotals[1] ?? 0).toFixed(2)) },
    { week: 'Week 3', spent: Number((weeklyTotals[2] ?? 0).toFixed(2)) },
    { week: 'Week 4', spent: Number((weeklyTotals[3] ?? 0).toFixed(2)) }
  ];

  // 3. Monthly Spending Trend (current year)
  const monthlyTotals = Array(12).fill(0);
  for (const row of yearlyExpenses) {
    const expDate = new Date(row.expense_date);
    const expMonth = expDate.getMonth(); // 0-11
    monthlyTotals[expMonth] += Number(row.amount);
  }

  const monthShortNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const monthlySpendingTrend: MonthlySpendingTrend[] = monthShortNames.map((name, idx) => ({
    month: name,
    spent: Number(monthlyTotals[idx].toFixed(2))
  }));

  // 4. Payment Method Analytics
  const methodsMap = new Map<string, { count: number; spent: number }>();
  // Initialize allowed payment methods
  const allowedMethods = ['cash', 'upi', 'card', 'wallet', 'bank_transfer'];
  for (const method of allowedMethods) {
    methodsMap.set(method, { count: 0, spent: 0 });
  }

  for (const row of monthlyExpenses) {
    const method = row.payment_method || 'cash';
    const amount = Number(row.amount);
    const existing = methodsMap.get(method);
    if (existing) {
      existing.count += 1;
      existing.spent += amount;
    } else {
      methodsMap.set(method, { count: 1, spent: amount });
    }
  }

  const paymentMethodBreakdown: PaymentMethodBreakdown[] = Array.from(methodsMap.entries()).map(([method, data]) => ({
    method: method as any,
    count: data.count,
    spent: Number(data.spent.toFixed(2)),
    percentage: totalSpentThisMonth > 0
      ? Number(((data.spent / totalSpentThisMonth) * 100).toFixed(2))
      : 0
  })).sort((a, b) => b.spent - a.spent);

  // 5. Additional Analytics
  const averageDailySpending = totalSpentThisMonth > 0
    ? Number((totalSpentThisMonth / currentDay).toFixed(2))
    : 0;

  const firstCat = categoryBreakdown[0];
  const highestSpendingCategory = firstCat
    ? {
        category: firstCat.category,
        spent: firstCat.spent
      }
    : null;

  // Highest spending day
  const dayMap = new Map<string, number>();
  for (const row of monthlyExpenses) {
    const dateStr = row.expense_date;
    const amount = Number(row.amount);
    dayMap.set(dateStr, (dayMap.get(dateStr) || 0) + amount);
  }

  let highestSpendingDay: { date: string; spent: number } | null = null;
  for (const [date, spent] of dayMap.entries()) {
    if (!highestSpendingDay || spent > highestSpendingDay.spent) {
      highestSpendingDay = { date, spent: Number(spent.toFixed(2)) };
    }
  }

  // Largest expense
  let largestExpenseRow: any = null;
  for (const row of monthlyExpenses) {
    if (!largestExpenseRow || Number(row.amount) > Number(largestExpenseRow.amount)) {
      largestExpenseRow = row;
    }
  }
  const largestExpense = largestExpenseRow ? mapDbRowToExpense(largestExpenseRow) : null;

  // Total savings contributions during the month
  const monthlyContributions = contributionsResult.data || [];
  const totalSavingsContributions = monthlyContributions.reduce((sum, c) => sum + Number(c.amount), 0);

  // Goal completion rate
  const goals = goalsResult.data || [];
  const totalGoalsCount = goals.length;
  const completedGoalsCount = goals.filter(
    (g) => g.status === 'completed' || Number(g.saved_amount) >= Number(g.target_amount)
  ).length;

  const goalCompletionRate = totalGoalsCount > 0
    ? Math.round((completedGoalsCount / totalGoalsCount) * 100)
    : 0;

  return {
    categoryBreakdown,
    weeklySpendingTrend,
    monthlySpendingTrend,
    paymentMethodBreakdown,
    averageDailySpending,
    highestSpendingCategory,
    highestSpendingDay,
    largestExpense,
    totalSavingsContributions,
    goalCompletionRate
  };
}
