import { createContext } from 'react';
import type { Expense } from '../types/expense';
import type { Goal } from '../types/goal';

export interface AppDataContextValue {
  expenses: Expense[];
  goals: Goal[];
  monthlyBalance: number;
  addExpense: (e: Expense) => void;
}

export const AppDataContext = createContext<AppDataContextValue | undefined>(undefined);
