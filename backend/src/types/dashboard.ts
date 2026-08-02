import type { Expense } from './expense.js';
import type { Goal } from './goal.js';

export interface DashboardSummary {
  monthlyBudget: number;
  totalSpent: number;
  remainingBudget: number;
  budgetUtilizationPercentage: number;
  dailySafeSpendingRecommendation: number;
  transactionCount: number;
  savingsAmount: number;
  financialHealthScore: number;
  recentExpenses: Expense[];
  topGoals: Goal[];
  currentMonthName: string;
  daysRemainingInMonth: number;
}
