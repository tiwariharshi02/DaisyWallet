import { supabaseAdmin } from '../config/supabase.js';
import type { DashboardSummary } from '../types/dashboard.js';
import { mapDbRowToExpense } from './expense.service.js';
import { mapDbRowToGoal } from './goal.service.js';
import { AppError } from '../utils/AppError.js';

/**
 * Fetch and calculate the complete dashboard summary for the user.
 */
export async function getDashboardSummary(userId: string): Promise<DashboardSummary> {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth() + 1; // 1-12
  const currentDay = now.getDate();

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];
  const currentMonthName = monthNames[now.getMonth()] || '';

  const lastDayOfMonth = new Date(year, month, 0).getDate();
  const daysRemainingInMonth = lastDayOfMonth - currentDay;
  const daysRemainingForBudget = Math.max(1, daysRemainingInMonth);

  // Define Date range for the current month
  const startOfMonthStr = `${year}-${String(month).padStart(2, '0')}-01`;
  const endOfMonthStr = `${year}-${String(month).padStart(2, '0')}-${String(lastDayOfMonth).padStart(2, '0')}`;

  const startOfMonthTimestamp = new Date(year, month - 1, 1).toISOString();
  const endOfMonthTimestamp = new Date(year, month, 0, 23, 59, 59, 999).toISOString();

  // Execute database queries in parallel
  const [
    budgetResult,
    profileResult,
    expensesResult,
    recentExpensesResult,
    goalsResult,
    contributionsResult
  ] = await Promise.all([
    supabaseAdmin
      .from('monthly_budgets')
      .select('*')
      .eq('user_id', userId)
      .eq('year', year)
      .eq('month', month)
      .maybeSingle(),
    supabaseAdmin
      .from('profiles')
      .select('monthly_budget')
      .eq('id', userId)
      .single(),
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
      .order('expense_date', { ascending: false })
      .order('created_at', { ascending: false })
      .limit(5),
    supabaseAdmin
      .from('savings_goals')
      .select('*, contributions:goal_contributions(*)')
      .eq('user_id', userId)
      .is('deleted_at', null),
    supabaseAdmin
      .from('goal_contributions')
      .select('amount, contributed_at')
      .eq('user_id', userId)
      .gte('contributed_at', startOfMonthTimestamp)
      .lte('contributed_at', endOfMonthTimestamp)
  ]);

  if (profileResult.error) {
    throw new AppError('Failed to fetch user profile monthly budget fallback', 500, {
      code: 'PROFILE_FETCH_FAILED',
      details: profileResult.error.message
    });
  }

  if (expensesResult.error) {
    throw new AppError('Failed to fetch monthly expenses', 500, {
      code: 'EXPENSES_FETCH_FAILED',
      details: expensesResult.error.message
    });
  }

  if (recentExpensesResult.error) {
    throw new AppError('Failed to fetch recent expenses', 500, {
      code: 'RECENT_EXPENSES_FETCH_FAILED',
      details: recentExpensesResult.error.message
    });
  }

  if (goalsResult.error) {
    throw new AppError('Failed to fetch savings goals', 500, {
      code: 'GOALS_FETCH_FAILED',
      details: goalsResult.error.message
    });
  }

  if (contributionsResult.error) {
    throw new AppError('Failed to fetch savings contributions', 500, {
      code: 'CONTRIBUTIONS_FETCH_FAILED',
      details: contributionsResult.error.message
    });
  }

  // 1. Resolve Monthly Budget & Savings Target
  let monthlyBudget = Number(profileResult.data?.monthly_budget || 0);
  let savingsTarget = 0;

  if (budgetResult.data) {
    monthlyBudget = Number(budgetResult.data.total_amount);
    savingsTarget = Number(budgetResult.data.savings_target || 0);
  }

  // 2. Spent & Transactions calculations
  const monthlyExpenses = expensesResult.data || [];
  const totalSpent = monthlyExpenses.reduce((sum, exp) => sum + Number(exp.amount), 0);
  const transactionCount = monthlyExpenses.length;
  const remainingBudget = Math.max(0, monthlyBudget - totalSpent);

  const budgetUtilizationPercentage = monthlyBudget > 0
    ? Math.min(100, Math.round((totalSpent / monthlyBudget) * 100))
    : 0;

  const dailySafeSpendingRecommendation = remainingBudget > 0
    ? Number((remainingBudget / daysRemainingForBudget).toFixed(2))
    : 0;

  // 3. Savings calculations
  const monthlyContributions = contributionsResult.data || [];
  const savingsAmount = monthlyContributions.reduce((sum, c) => sum + Number(c.amount), 0);

  // 4. Map goals & filter active/overdue top 3
  const allGoals = (goalsResult.data || []).map((row: any) => mapDbRowToGoal(row));
  const activeGoals = allGoals.filter((g) => g.status === 'Active' || g.status === 'Overdue');
  // Sort active goals by progress percentage descending, limit to 3
  const topGoals = [...activeGoals]
    .sort((a, b) => b.progressPercentage - a.progressPercentage)
    .slice(0, 3);

  // 5. Recent Expenses mapping
  const recentExpenses = (recentExpensesResult.data || []).map((row: any) => mapDbRowToExpense(row));

  // 6. Calculate Financial Health Score
  const financialHealthScore = calculateFinancialHealthScore({
    monthlyBudget,
    totalSpent,
    savingsTarget,
    savingsAmount,
    activeGoals,
    monthlyExpenses
  });

  return {
    monthlyBudget,
    totalSpent,
    remainingBudget,
    budgetUtilizationPercentage,
    dailySafeSpendingRecommendation,
    transactionCount,
    savingsAmount,
    financialHealthScore,
    recentExpenses,
    topGoals,
    currentMonthName,
    daysRemainingInMonth
  };
}

/**
 * Heuristics to compute a financial health score from 0 to 100 based on month statistics.
 */
function calculateFinancialHealthScore(data: {
  monthlyBudget: number;
  totalSpent: number;
  savingsTarget: number;
  savingsAmount: number;
  activeGoals: any[];
  monthlyExpenses: any[];
}): number {
  const { monthlyBudget, totalSpent, savingsTarget, savingsAmount, activeGoals, monthlyExpenses } = data;

  // 1. Budget Discipline (0 - 100)
  let budgetDiscipline = 50;
  if (monthlyBudget > 0) {
    const utilization = totalSpent / monthlyBudget;
    if (utilization <= 0.8) {
      budgetDiscipline = 100;
    } else if (utilization <= 1.0) {
      budgetDiscipline = Math.round(100 - (utilization - 0.8) * 100);
    } else {
      budgetDiscipline = Math.max(0, Math.round(80 - (utilization - 1.0) * 100));
    }
  }

  // 2. Savings Progress (0 - 100)
  let savingsProgress = 50;
  if (savingsTarget > 0) {
    const progress = savingsAmount / savingsTarget;
    savingsProgress = Math.min(100, Math.round(progress * 100));
  } else if (savingsAmount > 0) {
    savingsProgress = 80;
  }

  // 3. Goal Completion Progress (0 - 100)
  let goalCompletion = 70;
  if (activeGoals.length > 0) {
    const avgProgress = activeGoals.reduce((sum, g) => sum + g.progressPercentage, 0) / activeGoals.length;
    goalCompletion = Math.min(100, Math.round(avgProgress));
  }

  // 4. Smart Habits (0 - 100)
  let smartHabits = 0;
  if (totalSpent <= monthlyBudget && monthlyBudget > 0) smartHabits += 30;
  if (activeGoals.length > 0) smartHabits += 20;
  if (savingsAmount > 0) smartHabits += 30;
  if (monthlyExpenses.length >= 3) smartHabits += 20;

  // 5. Spending Consistency (0 - 100)
  let spendingConsistency = 100;
  if (totalSpent > 0 && monthlyExpenses.length > 0) {
    const largestAmt = Math.max(...monthlyExpenses.map((e) => Number(e.amount)));
    const ratio = largestAmt / totalSpent;
    if (ratio > 0.3) {
      spendingConsistency = Math.max(0, Math.round(100 - (ratio - 0.3) * 100));
    }
  }

  // Average of 5 pillars
  return Math.round((budgetDiscipline + savingsProgress + goalCompletion + smartHabits + spendingConsistency) / 5);
}
