import type { ExpenseCategory, PaymentMethod, Expense } from './expense.js';

export interface CategoryBreakdown {
  category: ExpenseCategory;
  spent: number;
  percentage: number;
}

export interface WeeklySpendingTrend {
  week: string; // e.g. "Week 1", "Week 2"
  spent: number;
}

export interface MonthlySpendingTrend {
  month: string; // e.g. "Jan", "Feb"
  spent: number;
}

export interface PaymentMethodBreakdown {
  method: PaymentMethod;
  count: number;
  spent: number;
  percentage: number;
}

export interface SpendingAnalytics {
  categoryBreakdown: CategoryBreakdown[];
  weeklySpendingTrend: WeeklySpendingTrend[];
  monthlySpendingTrend: MonthlySpendingTrend[];
  paymentMethodBreakdown: PaymentMethodBreakdown[];
  averageDailySpending: number;
  highestSpendingCategory: {
    category: ExpenseCategory;
    spent: number;
  } | null;
  highestSpendingDay: {
    date: string; // YYYY-MM-DD
    spent: number;
  } | null;
  largestExpense: Expense | null;
  totalSavingsContributions: number;
  goalCompletionRate: number;
}
