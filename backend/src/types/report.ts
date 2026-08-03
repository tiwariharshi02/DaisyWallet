import type { ExpenseCategory, Expense } from './expense.js';

export interface GoalProgressSummary {
  id: string;
  name: string;
  emoji: string;
  targetAmount: number;
  savedAmount: number;
  progressPercentage: number;
}

export interface FinancialPersonalityInfo {
  title: string;
  description: string;
  badge: string;
  reason: string;
  score: number;
  improvementSuggestions: string[];
}

export interface MonthlyFinancialReport {
  currentMonth: string; // e.g. "August"
  monthlyBudget: number;
  totalIncome: number;
  totalExpenses: number;
  remainingBudget: number;
  totalSavings: number;
  savingsRate: number; // percentage (0 - 100)
  budgetUtilization: number; // percentage (0 - 100)
  financialHealthScore: number;
  financialPersonality: FinancialPersonalityInfo;
  bestSpendingCategory: ExpenseCategory | null;
  highestSpendingCategory: ExpenseCategory | null;
  largestExpense: Expense | null;
  highestSpendingDay: {
    date: string;
    spent: number;
  } | null;
  averageDailySpending: number;
  totalTransactions: number;
  goalProgressSummary: GoalProgressSummary[];
  completedGoals: number;
  activeGoals: number;
  overdueGoals: number;
  personalizedDaisyFinancialAdvice: string[];
}
