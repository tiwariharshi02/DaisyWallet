export type PaymentMethod = 'cash' | 'upi' | 'card' | 'wallet' | 'bank_transfer';

export interface ExpenseCategory {
  id: string;
  name: string;
  emoji: string;
  color: string;
}

export interface Expense {
  id: string;
  title: string;
  amount: number;
  note: string | null;
  emoji: string;
  paymentMethod: PaymentMethod;
  expenseDate: string; // YYYY-MM-DD
  createdAt: string;
  updatedAt: string;
  category: ExpenseCategory;
}

export interface ExpensesSummary {
  totalSpent: number;
  monthlySpent: number;
  transactionCount: number;
}

export interface PaginatedExpensesResponse {
  expenses: Expense[];
  summary: ExpensesSummary;
  pagination: {
    page: number;
    limit: number;
    totalCount: number;
    totalPages: number;
  };
}
