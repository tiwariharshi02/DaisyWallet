import { useState, type ReactNode } from 'react';
import type { Expense } from '../types/expense';
import type { Goal } from '../types/goal';
import { INITIAL_EXPENSES, INITIAL_GOALS, MONTHLY_BALANCE } from '../data/dummyData';
import { AppDataContext } from './appDataContextObject';

export function AppDataProvider({ children }: { children: ReactNode }) {
  const [expenses, setExpenses] = useState<Expense[]>(INITIAL_EXPENSES);
  const [goals] = useState<Goal[]>(INITIAL_GOALS);

  const addExpense = (e: Expense) => setExpenses((prev) => [e, ...prev]);

  return (
    <AppDataContext.Provider value={{ expenses, goals, monthlyBalance: MONTHLY_BALANCE, addExpense }}>
      {children}
    </AppDataContext.Provider>
  );
}
