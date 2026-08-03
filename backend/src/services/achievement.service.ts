import { supabaseAdmin } from '../config/supabase.js';
import type { Achievement } from '../types/achievement.js';
import { AppError } from '../utils/AppError.js';

/**
 * Dynamically evaluate and calculate all achievements for the user based on their data.
 */
export async function calculateAchievements(userId: string): Promise<Achievement[]> {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth() + 1;

  const startOfMonthStr = `${year}-${String(month).padStart(2, '0')}-01`;
  const lastDayVal = new Date(year, month, 0).getDate();
  const endOfMonthStr = `${year}-${String(month).padStart(2, '0')}-${String(lastDayVal).padStart(2, '0')}`;

  const [expensesResult, goalsResult, contributionsResult, budgetResult, profileResult] = await Promise.all([
    supabaseAdmin
      .from('expenses')
      .select('amount, expense_date, created_at')
      .eq('user_id', userId)
      .is('deleted_at', null),
    supabaseAdmin
      .from('savings_goals')
      .select('id, target_amount, saved_amount, completed_at, status')
      .eq('user_id', userId)
      .is('deleted_at', null),
    supabaseAdmin
      .from('goal_contributions')
      .select('amount, contributed_at, created_at')
      .eq('user_id', userId)
      .order('contributed_at', { ascending: true }),
    supabaseAdmin
      .from('monthly_budgets')
      .select('total_amount, savings_target')
      .eq('user_id', userId)
      .eq('year', year)
      .eq('month', month)
      .maybeSingle(),
    supabaseAdmin
      .from('profiles')
      .select('monthly_budget')
      .eq('id', userId)
      .single()
  ]);

  if (expensesResult.error) {
    throw new AppError('Failed to fetch expenses for achievements', 500, {
      code: 'EXPENSES_FETCH_FAILED',
      details: expensesResult.error.message
    });
  }

  if (goalsResult.error) {
    throw new AppError('Failed to fetch savings goals for achievements', 500, {
      code: 'GOALS_FETCH_FAILED',
      details: goalsResult.error.message
    });
  }

  if (contributionsResult.error) {
    throw new AppError('Failed to fetch contributions for achievements', 500, {
      code: 'CONTRIBUTIONS_FETCH_FAILED',
      details: contributionsResult.error.message
    });
  }

  if (profileResult.error) {
    throw new AppError('Failed to fetch profile monthly budget for achievements', 500, {
      code: 'PROFILE_FETCH_FAILED',
      details: profileResult.error.message
    });
  }

  const allExpenses = expensesResult.data || [];
  const allGoals = goalsResult.data || [];
  const allContributions = contributionsResult.data || [];

  // Filter current month's expenses
  const monthlyExpenses = allExpenses.filter((e) => {
    return e.expense_date >= startOfMonthStr && e.expense_date <= endOfMonthStr;
  });

  const totalSpentThisMonth = monthlyExpenses.reduce((sum, e) => sum + Number(e.amount), 0);

  // Resolve budget limit
  let monthlyBudget = Number(profileResult.data?.monthly_budget || 0);
  let savingsTarget = 0;
  if (budgetResult.data) {
    monthlyBudget = Number(budgetResult.data.total_amount);
    savingsTarget = Number(budgetResult.data.savings_target || 0);
  }

  // Filter contributions in the current month
  const startOfMonthTimestamp = new Date(year, month - 1, 1).getTime();
  const endOfMonthTimestamp = new Date(year, month, 0, 23, 59, 59, 999).getTime();

  const monthlyContributions = allContributions.filter((c) => {
    const t = new Date(c.contributed_at).getTime();
    return t >= startOfMonthTimestamp && t <= endOfMonthTimestamp;
  });

  const savingsAmount = monthlyContributions.reduce((sum, c) => sum + Number(c.amount), 0);

  // 1. First Expense
  const firstExpenseUnlocked = allExpenses.length >= 1;
  let firstExpenseUnlockDate: string | null = null;
  if (firstExpenseUnlocked) {
    // Sort all expenses to find the earliest
    const sorted = [...allExpenses].sort(
      (a, b) => new Date(a.expense_date).getTime() - new Date(b.expense_date).getTime()
    );
    firstExpenseUnlockDate = sorted[0]?.expense_date || sorted[0]?.created_at || null;
  }

  // 2. Budget Master
  const budgetMasterUnlocked = monthlyBudget > 0 && totalSpentThisMonth <= monthlyBudget;
  let budgetMasterUnlockDate: string | null = null;
  if (budgetMasterUnlocked && monthlyExpenses.length > 0) {
    const sorted = [...monthlyExpenses].sort(
      (a, b) => new Date(b.expense_date).getTime() - new Date(a.expense_date).getTime()
    );
    budgetMasterUnlockDate = sorted[0]?.expense_date || sorted[0]?.created_at || null;
  }

  // 3. Savings Star
  const savingsStarUnlocked = savingsAmount > 0;
  let savingsStarUnlockDate: string | null = null;
  if (savingsStarUnlocked && monthlyContributions.length > 0) {
    const sorted = [...monthlyContributions].sort(
      (a, b) => new Date(a.contributed_at).getTime() - new Date(b.contributed_at).getTime()
    );
    savingsStarUnlockDate = sorted[0]?.contributed_at || null;
  }

  // 4. Goal Crusher
  const completedGoals = allGoals.filter(
    (g) => g.status === 'completed' || Number(g.saved_amount) >= Number(g.target_amount)
  );
  const goalCrusherUnlocked = completedGoals.length >= 1;
  let goalCrusherUnlockDate: string | null = null;
  if (goalCrusherUnlocked) {
    const sorted = [...completedGoals].sort(
      (a, b) => new Date(b.completed_at || now).getTime() - new Date(a.completed_at || now).getTime()
    );
    goalCrusherUnlockDate = sorted[0]?.completed_at || now.toISOString();
  }

  // 5. Consistent Saver
  const consistentSaverUnlocked = allContributions.length >= 3;
  let consistentSaverUnlockDate: string | null = null;
  if (consistentSaverUnlocked) {
    consistentSaverUnlockDate = allContributions[2]?.contributed_at || null;
  }

  // 6. Smart Spender
  const utilization = monthlyBudget > 0 ? totalSpentThisMonth / monthlyBudget : 0;
  const smartSpenderUnlocked = monthlyBudget > 0 && utilization >= 0.1 && utilization <= 0.8;
  let smartSpenderUnlockDate: string | null = null;
  if (smartSpenderUnlocked && monthlyExpenses.length > 0) {
    const sorted = [...monthlyExpenses].sort(
      (a, b) => new Date(b.expense_date).getTime() - new Date(a.expense_date).getTime()
    );
    smartSpenderUnlockDate = sorted[0]?.expense_date || sorted[0]?.created_at || null;
  }

  // 7. Expense Tracker
  const expenseTrackerUnlocked = monthlyExpenses.length >= 5;
  let expenseTrackerUnlockDate: string | null = null;
  if (expenseTrackerUnlocked) {
    const sorted = [...monthlyExpenses].sort(
      (a, b) => new Date(a.expense_date).getTime() - new Date(b.expense_date).getTime()
    );
    expenseTrackerUnlockDate = sorted[4]?.expense_date || sorted[4]?.created_at || null;
  }

  // 8. Monthly Champion
  const activeGoalsForScore = allGoals.filter((g) => g.status === 'active' || g.status === 'active_overdue' || Number(g.saved_amount) < Number(g.target_amount));
  const healthScore = calculateFinancialHealthScore({
    monthlyBudget,
    totalSpent: totalSpentThisMonth,
    savingsTarget,
    savingsAmount,
    activeGoals: activeGoalsForScore,
    monthlyExpenses
  });
  const monthlyChampionUnlocked = healthScore >= 85;
  let monthlyChampionUnlockDate: string | null = null;
  if (monthlyChampionUnlocked) {
    monthlyChampionUnlockDate = now.toISOString();
  }

  const achievements: Achievement[] = [
    {
      name: 'First Expense',
      description: 'Log your very first expense.',
      badge: '🌸',
      status: firstExpenseUnlocked ? 'Unlocked' : 'Locked',
      unlockDate: firstExpenseUnlockDate
    },
    {
      name: 'Budget Master',
      description: 'Stay within budget for an entire month.',
      badge: '⭐',
      status: budgetMasterUnlocked ? 'Unlocked' : 'Locked',
      unlockDate: budgetMasterUnlockDate
    },
    {
      name: 'Savings Star',
      description: 'Save money by contributing to a savings goal.',
      badge: '💰',
      status: savingsStarUnlocked ? 'Unlocked' : 'Locked',
      unlockDate: savingsStarUnlockDate
    },
    {
      name: 'Goal Crusher',
      description: 'Complete any savings goal successfully.',
      badge: '🎯',
      status: goalCrusherUnlocked ? 'Unlocked' : 'Locked',
      unlockDate: goalCrusherUnlockDate
    },
    {
      name: 'Consistent Saver',
      description: 'Make at least 3 contributions towards your savings goals.',
      badge: '🔥',
      status: consistentSaverUnlocked ? 'Unlocked' : 'Locked',
      unlockDate: consistentSaverUnlockDate
    },
    {
      name: 'Smart Spender',
      description: 'Keep your budget utilization between 10% and 80%.',
      badge: '🌼',
      status: smartSpenderUnlocked ? 'Unlocked' : 'Locked',
      unlockDate: smartSpenderUnlockDate
    },
    {
      name: 'Expense Tracker',
      description: 'Log at least 5 expenses in a single month.',
      badge: '📱',
      status: expenseTrackerUnlocked ? 'Unlocked' : 'Locked',
      unlockDate: expenseTrackerUnlockDate
    },
    {
      name: 'Monthly Champion',
      description: 'Achieve a Financial Health Score of 85 or above.',
      badge: '🏆',
      status: monthlyChampionUnlocked ? 'Unlocked' : 'Locked',
      unlockDate: monthlyChampionUnlockDate
    }
  ];

  return achievements;
}

/**
 * Health Score helper identical to dashboard summary calculations.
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

  let savingsProgress = 50;
  if (savingsTarget > 0) {
    const progress = savingsAmount / savingsTarget;
    savingsProgress = Math.min(100, Math.round(progress * 100));
  } else if (savingsAmount > 0) {
    savingsProgress = 80;
  }

  let goalCompletion = 70;
  if (activeGoals.length > 0) {
    const activeWithPercentage = activeGoals.map((g) => {
      const target = Number(g.target_amount);
      const saved = Number(g.saved_amount);
      return target > 0 ? Math.round((saved / target) * 100) : 0;
    });
    const avgProgress = activeWithPercentage.reduce((sum, p) => sum + p, 0) / activeGoals.length;
    goalCompletion = Math.min(100, Math.round(avgProgress));
  }

  let smartHabits = 0;
  if (totalSpent <= monthlyBudget && monthlyBudget > 0) smartHabits += 30;
  if (activeGoals.length > 0) smartHabits += 20;
  if (savingsAmount > 0) smartHabits += 30;
  if (monthlyExpenses.length >= 3) smartHabits += 20;

  let spendingConsistency = 100;
  if (totalSpent > 0 && monthlyExpenses.length > 0) {
    const largestAmt = Math.max(...monthlyExpenses.map((e) => Number(e.amount)));
    const ratio = largestAmt / totalSpent;
    if (ratio > 0.3) {
      spendingConsistency = Math.max(0, Math.round(100 - (ratio - 0.3) * 100));
    }
  }

  return Math.round((budgetDiscipline + savingsProgress + goalCompletion + smartHabits + spendingConsistency) / 5);
}
