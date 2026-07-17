export type GoalStatus = 'Active' | 'Completed' | 'Overdue';

export interface GoalContribution {
  id: string;
  goalId: string;
  amount: number;
  note: string;
  contributedAt: string;
}

export interface Goal {
  id: string;
  name: string;
  emoji: string;
  color: string;
  targetAmount: number;
  savedAmount: number;
  remainingAmount: number; // dynamically calculated
  progressPercentage: number; // dynamically calculated
  deadline: string | null; // YYYY-MM-DD
  remainingDays: number | null; // dynamically calculated
  status: GoalStatus; // dynamically calculated
  createdAt: string;
  updatedAt: string;
  contributions?: GoalContribution[];
}

export interface PaginatedGoalsResponse {
  goals: Goal[];
  pagination: {
    page: number;
    limit: number;
    totalCount: number;
    totalPages: number;
  };
}
