import type { DashboardSummary } from './dashboard.js';
import type { SpendingAnalytics } from './analytics.js';
import type { MonthlyFinancialReport } from './report.js';
import type { Achievement } from './achievement.js';

export interface ChatMessageInput {
  message: string;
}

export interface AffordabilityInput {
  price: number;
  category?: string;
  description?: string;
}

export interface UserFinancialContext {
  profile: {
    fullName?: string;
    currency: string;
    monthlyBudget: number;
    theme: string;
    onboardingCompletedAt: string | null;
  };
  dashboard: DashboardSummary;
  analytics: SpendingAnalytics;
  monthlyReport: MonthlyFinancialReport;
  achievements: Achievement[];
}

export interface ChatReplyResponse {
  reply: string;
  suggestions: string[];
  contextUsed: Partial<UserFinancialContext>;
}

export type AffordabilityStatus = 'AFFORDABLE' | 'CAUTION' | 'NOT_RECOMMENDED';

export interface AffordabilityResponse {
  status: AffordabilityStatus;
  remainingBudgetAfterPurchase: number;
  budgetUtilizationAfterPurchase: number;
  impactOnGoals: string;
  suggestedWeeklySavings: number;
  recommendation: string;
  explanation: string;
}
