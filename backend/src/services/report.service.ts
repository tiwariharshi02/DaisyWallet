import { supabaseAdmin } from '../config/supabase.js';
import type { MonthlyFinancialReport, FinancialPersonalityInfo, GoalProgressSummary } from '../types/report.js';
import { mapDbRowToExpense } from './expense.service.js';
import { AppError } from '../utils/AppError.js';

/**
 * Dynamically calculate the user's financial personality based on spending habits, savings rate, and goal progress.
 */
export async function getFinancialPersonality(userId: string): Promise<FinancialPersonalityInfo> {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth() + 1;

  const startOfMonthStr = `${year}-${String(month).padStart(2, '0')}-01`;
  const lastDayVal = new Date(year, month, 0).getDate();
  const endOfMonthStr = `${year}-${String(month).padStart(2, '0')}-${String(lastDayVal).padStart(2, '0')}`;

  const startOfMonthTimestamp = new Date(year, month - 1, 1).toISOString();
  const endOfMonthTimestamp = new Date(year, month, 0, 23, 59, 59, 999).toISOString();

  const [expensesResult, goalsResult, contributionsResult, budgetResult, profileResult] = await Promise.all([
    supabaseAdmin
      .from('expenses')
      .select('*, category:expense_categories(id, name, emoji, color)')
      .eq('user_id', userId)
      .is('deleted_at', null)
      .gte('expense_date', startOfMonthStr)
      .lte('expense_date', endOfMonthStr),
    supabaseAdmin
      .from('savings_goals')
      .select('id, target_amount, saved_amount, deadline, status')
      .eq('user_id', userId)
      .is('deleted_at', null),
    supabaseAdmin
      .from('goal_contributions')
      .select('amount')
      .eq('user_id', userId)
      .gte('contributed_at', startOfMonthTimestamp)
      .lte('contributed_at', endOfMonthTimestamp),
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
    throw new AppError('Failed to fetch monthly expenses for personality calculation', 500, {
      code: 'EXPENSES_FETCH_FAILED',
      details: expensesResult.error.message
    });
  }

  if (goalsResult.error) {
    throw new AppError('Failed to fetch savings goals for personality calculation', 500, {
      code: 'GOALS_FETCH_FAILED',
      details: goalsResult.error.message
    });
  }

  if (contributionsResult.error) {
    throw new AppError('Failed to fetch savings contributions for personality calculation', 500, {
      code: 'CONTRIBUTIONS_FETCH_FAILED',
      details: contributionsResult.error.message
    });
  }

  if (profileResult.error) {
    throw new AppError('Failed to fetch profile budget for personality calculation', 500, {
      code: 'PROFILE_FETCH_FAILED',
      details: profileResult.error.message
    });
  }

  const monthlyExpenses = expensesResult.data || [];
  const allGoals = goalsResult.data || [];
  const monthlyContributions = contributionsResult.data || [];

  const totalSpent = monthlyExpenses.reduce((sum, e) => sum + Number(e.amount), 0);
  const totalSavings = monthlyContributions.reduce((sum, c) => sum + Number(c.amount), 0);

  let monthlyBudget = Number(profileResult.data?.monthly_budget || 0);
  let savingsTarget = 0;
  if (budgetResult.data) {
    monthlyBudget = Number(budgetResult.data.total_amount);
    savingsTarget = Number(budgetResult.data.savings_target || 0);
  }

  const activeGoals = allGoals.filter((g) => g.status === 'active' || Number(g.saved_amount) < Number(g.target_amount));

  // Calculate health score first
  const score = calculateFinancialHealthScore({
    monthlyBudget,
    totalSpent,
    savingsTarget,
    savingsAmount: totalSavings,
    activeGoals,
    monthlyExpenses
  });

  const utilization = monthlyBudget > 0 ? totalSpent / monthlyBudget : 0;
  const savingsRate = monthlyBudget > 0 ? totalSavings / monthlyBudget : 0;

  // Shopping spent share
  const shoppingSpent = monthlyExpenses
    .filter((e) => e.category && e.category.name.toLowerCase().includes('shopping'))
    .reduce((sum, e) => sum + Number(e.amount), 0);
  const shoppingShare = totalSpent > 0 ? shoppingSpent / totalSpent : 0;

  // Food spent share
  const foodSpent = monthlyExpenses
    .filter((e) => e.category && (e.category.name.toLowerCase().includes('food') || e.category.name.toLowerCase().includes('coffee') || e.category.name.toLowerCase().includes('snack')))
    .reduce((sum, e) => sum + Number(e.amount), 0);
  const foodShare = totalSpent > 0 ? foodSpent / totalSpent : 0;

  // Overdue goals
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const overdueGoalsCount = allGoals.filter(
    (g) => Number(g.saved_amount) < Number(g.target_amount) && g.deadline && new Date(g.deadline) < today
  ).length;

  // Resolve Personality Heuristics
  let title = 'Berry Balanced';
  let badge = '🍓';
  let description = 'You strike a sweet balance between spending and saving.';
  let reason = 'You maintain standard financial discipline, keeping spending moderate and saving regularly.';
  let improvementSuggestions = [
    'Try saving an extra 5% of your income at the start of the month.',
    'Review your subscriptions to see if you can cut down on unused services.'
  ];

  if (score >= 90) {
    title = "Daisy's Favorite";
    badge = '🌼';
    description = "Exceptional all-round financial habits — Daisy is so proud of you!";
    reason = 'Your budgeting, savings rate, and goal completions are exemplary this month.';
    improvementSuggestions = [
      'Share your budgeting tips with a friend!',
      'Consider starting an investment goal to grow your savings.'
    ];
  } else if (utilization > 1.0 || overdueGoalsCount > 0) {
    title = 'Oopsie Chick';
    badge = '🐣';
    description = 'Impulse buys happen, but you are learning and improving every month.';
    reason = 'You went over your monthly budget limit or have goals currently past their deadlines.';
    improvementSuggestions = [
      'Set up daily check-ins for the first week of the month to catch overspending early.',
      'Reduce your budget limit by 10% next month to build a margin of safety.'
    ];
  } else if (utilization <= 0.85 && monthlyExpenses.length >= 5 && totalSpent < monthlyBudget * 0.9) {
    title = 'Plush Protector';
    badge = '🛡';
    description = 'You guard your budget fiercely and rarely go over your limits.';
    reason = 'You closely tracked all transactions and stayed well below your monthly budget.';
    improvementSuggestions = [
      'Don’t forget to reward yourself occasionally for staying so disciplined!',
      'Allocate a portion of your remaining budget to one of your active savings goals.'
    ];
  } else if (savingsRate >= 0.25 || monthlyContributions.length >= 3) {
    title = 'Cozy Saver';
    badge = '🌸';
    description = 'You love tucking money away and building a soft financial cushion.';
    reason = 'You saved a high percentage of your budget and contributed consistently to your goals.';
    improvementSuggestions = [
      'Automate your goal contributions to make savings even more effortless.',
      'Explore high-yield options to keep your growing savings cushion cozy.'
    ];
  } else if (foodShare >= 0.3) {
    title = 'Snackie Sweetheart';
    badge = '☕';
    description = 'Food and café visits are where most of your money goes — and you love it!';
    reason = 'Cafes, dining, and snacks made up the largest share of your spending this month.';
    improvementSuggestions = [
      'Try meal prepping on weekends to save on cafe visits during weekdays.',
      'Set a specific "cafe limit" in your category budget allocations.'
    ];
  } else if (shoppingShare >= 0.25) {
    title = 'Shopping Bunny';
    badge = '🛍';
    description = 'Retail therapy is real — you enjoy treating yourself to little joys.';
    reason = 'Shopping and treats were a significant focus of your expenses this month.';
    improvementSuggestions = [
      'Use the 48-hour rule: wait 48 hours before purchasing items in your shopping cart.',
      'Log shopping expenses immediately to visualize their impact on your budget.'
    ];
  } else if (utilization >= 0.5 && utilization <= 0.8 && savingsRate >= 0.1) {
    title = 'Berry Balanced';
    badge = '🍓';
    description = 'You strike a sweet balance between spending and saving.';
    reason = 'You successfully managed moderate spending while keeping your savings consistent.';
    improvementSuggestions = [
      'Try setting a slightly higher savings target for next month.',
      'Log your transactions daily to keep this balanced momentum.'
    ];
  }

  return {
    title,
    description,
    badge,
    reason,
    score,
    improvementSuggestions
  };
}

/**
 * Generate a dynamically calculated Monthly Financial Report.
 */
export async function getMonthlyReport(userId: string): Promise<MonthlyFinancialReport> {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth() + 1;

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];
  const currentMonth = monthNames[now.getMonth()] || '';

  const startOfMonthStr = `${year}-${String(month).padStart(2, '0')}-01`;
  const lastDayVal = new Date(year, month, 0).getDate();
  const endOfMonthStr = `${year}-${String(month).padStart(2, '0')}-${String(lastDayVal).padStart(2, '0')}`;

  const startOfMonthTimestamp = new Date(year, month - 1, 1).toISOString();
  const endOfMonthTimestamp = new Date(year, month, 0, 23, 59, 59, 999).toISOString();

  // Parallel database calls
  const [expensesResult, goalsResult, contributionsResult, budgetResult, profileResult] = await Promise.all([
    supabaseAdmin
      .from('expenses')
      .select('*, category:expense_categories(id, name, emoji, color)')
      .eq('user_id', userId)
      .is('deleted_at', null)
      .gte('expense_date', startOfMonthStr)
      .lte('expense_date', endOfMonthStr),
    supabaseAdmin
      .from('savings_goals')
      .select('*')
      .eq('user_id', userId)
      .is('deleted_at', null),
    supabaseAdmin
      .from('goal_contributions')
      .select('amount, contributed_at')
      .eq('user_id', userId)
      .gte('contributed_at', startOfMonthTimestamp)
      .lte('contributed_at', endOfMonthTimestamp),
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
    throw new AppError('Failed to fetch monthly expenses for report', 500, {
      code: 'EXPENSES_FETCH_FAILED',
      details: expensesResult.error.message
    });
  }

  if (goalsResult.error) {
    throw new AppError('Failed to fetch savings goals for report', 500, {
      code: 'GOALS_FETCH_FAILED',
      details: goalsResult.error.message
    });
  }

  if (contributionsResult.error) {
    throw new AppError('Failed to fetch contributions for report', 500, {
      code: 'CONTRIBUTIONS_FETCH_FAILED',
      details: contributionsResult.error.message
    });
  }

  if (profileResult.error) {
    throw new AppError('Failed to fetch profile budget for report', 500, {
      code: 'PROFILE_FETCH_FAILED',
      details: profileResult.error.message
    });
  }

  const monthlyExpenses = expensesResult.data || [];
  const allGoals = goalsResult.data || [];
  const monthlyContributions = contributionsResult.data || [];

  // Resolution values
  let monthlyBudget = Number(profileResult.data?.monthly_budget || 0);
  let savingsTarget = 0;
  if (budgetResult.data) {
    monthlyBudget = Number(budgetResult.data.total_amount);
    savingsTarget = Number(budgetResult.data.savings_target || 0);
  }

  const totalIncome = Number(profileResult.data?.monthly_budget || 0);
  const totalExpenses = monthlyExpenses.reduce((sum, e) => sum + Number(e.amount), 0);
  const remainingBudget = Math.max(0, monthlyBudget - totalExpenses);
  const totalSavings = monthlyContributions.reduce((sum, c) => sum + Number(c.amount), 0);

  const savingsRate = totalIncome > 0 ? Number(((totalSavings / totalIncome) * 100).toFixed(2)) : 0;
  const budgetUtilization = monthlyBudget > 0 ? Number(((totalExpenses / monthlyBudget) * 100).toFixed(2)) : 0;

  // Active / Completed / Overdue goals count
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const completedGoals = allGoals.filter(
    (g) => g.status === 'completed' || Number(g.saved_amount) >= Number(g.target_amount)
  ).length;

  const overdueGoals = allGoals.filter(
    (g) => Number(g.saved_amount) < Number(g.target_amount) && g.deadline && new Date(g.deadline) < today
  ).length;

  const activeGoals = allGoals.length - completedGoals;

  // Goal Progress Summary
  const goalProgressSummary: GoalProgressSummary[] = allGoals
    .filter((g) => g.status !== 'archived')
    .map((g) => {
      const target = Number(g.target_amount);
      const saved = Number(g.saved_amount);
      return {
        id: g.id,
        name: g.name,
        emoji: g.emoji,
        targetAmount: target,
        savedAmount: saved,
        progressPercentage: target > 0 ? Math.round((saved / target) * 100) : 0
      };
    });

  // Best Category (lowest spend category with non-zero spent)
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

  const categoryTotals = Array.from(categoryMap.values());
  const sortedCategories = [...categoryTotals].sort((a, b) => b.spent - a.spent);

  const highestSpendingCategory = sortedCategories[0]
    ? {
        id: sortedCategories[0].category.id,
        name: sortedCategories[0].category.name,
        emoji: sortedCategories[0].category.emoji,
        color: sortedCategories[0].category.color
      }
    : null;

  const bestSpendingCategory = sortedCategories.length > 0 && sortedCategories[sortedCategories.length - 1]
    ? {
        id: sortedCategories[sortedCategories.length - 1]!.category.id,
        name: sortedCategories[sortedCategories.length - 1]!.category.name,
        emoji: sortedCategories[sortedCategories.length - 1]!.category.emoji,
        color: sortedCategories[sortedCategories.length - 1]!.category.color
      }
    : null;

  // Largest Expense
  let largestExpenseRow: any = null;
  for (const row of monthlyExpenses) {
    if (!largestExpenseRow || Number(row.amount) > Number(largestExpenseRow.amount)) {
      largestExpenseRow = row;
    }
  }
  const largestExpense = largestExpenseRow ? mapDbRowToExpense(largestExpenseRow) : null;

  // Highest Spending Day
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

  const currentDay = now.getDate();
  const averageDailySpending = totalExpenses > 0 ? Number((totalExpenses / currentDay).toFixed(2)) : 0;
  const totalTransactions = monthlyExpenses.length;

  const activeGoalsForScore = allGoals.filter((g) => g.status === 'active' || g.status === 'active_overdue' || Number(g.saved_amount) < Number(g.target_amount));
  // Financial Health Score
  const financialHealthScore = calculateFinancialHealthScore({
    monthlyBudget,
    totalSpent: totalExpenses,
    savingsTarget,
    savingsAmount: totalSavings,
    activeGoals: activeGoalsForScore,
    monthlyExpenses
  });

  // Financial Personality
  const financialPersonality = await getFinancialPersonality(userId);

  // Personalized Advice list
  const personalizedDaisyFinancialAdvice: string[] = [];
  if (budgetUtilization > 100) {
    personalizedDaisyFinancialAdvice.push(
      `Oh no! You went over your monthly budget limit by ₹${(totalExpenses - monthlyBudget).toFixed(2)}. Consider reviewing your dining out or subscription habits.`
    );
  } else if (budgetUtilization >= 80) {
    personalizedDaisyFinancialAdvice.push(
      `You used ${budgetUtilization}% of your budget this month. Try setting category budget caps to maintain a safe cushion next month.`
    );
  } else {
    personalizedDaisyFinancialAdvice.push(
      `Great job! You stayed well within budget, keeping utilization at ${budgetUtilization}%.`
    );
  }

  if (savingsRate >= 20) {
    personalizedDaisyFinancialAdvice.push(
      `Outstanding! Your savings rate is ${savingsRate}%. This builds a very healthy cushion.`
    );
  } else if (totalSavings > 0) {
    personalizedDaisyFinancialAdvice.push(
      `Good start on savings! You saved ₹${totalSavings} this month. Aim to reach a 20% savings rate next month.`
    );
  } else {
    personalizedDaisyFinancialAdvice.push(
      'Daisy tip: Try setting aside at least 10% of your income at the beginning of the month before spending.'
    );
  }

  if (overdueGoals > 0) {
    personalizedDaisyFinancialAdvice.push(
      `You have ${overdueGoals} savings goals past their deadlines. Consider extending the target dates or mapping a daily contribution plan.`
    );
  }

  return {
    currentMonth,
    monthlyBudget,
    totalIncome,
    totalExpenses,
    remainingBudget,
    totalSavings,
    savingsRate,
    budgetUtilization,
    financialHealthScore,
    financialPersonality,
    bestSpendingCategory,
    highestSpendingCategory,
    largestExpense,
    highestSpendingDay,
    averageDailySpending,
    totalTransactions,
    goalProgressSummary,
    completedGoals,
    activeGoals,
    overdueGoals,
    personalizedDaisyFinancialAdvice
  };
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
