export interface CategoryBudget {
  emoji: string;
  name: string;
  budget: number;
  spent: number;
  color: string;
  dark: string;
}

export const CATEGORIES: CategoryBudget[] = [
  { emoji: '🍕', name: 'Food & Drinks', budget: 6000, spent: 2840, color: '#FFB8D4', dark: '#C0607A' },
  { emoji: '🚕', name: 'Transport', budget: 1500, spent: 680, color: '#CFEFFF', dark: '#5A8BB0' },
  { emoji: '🛍', name: 'Shopping', budget: 2000, spent: 900, color: '#EADCF8', dark: '#8060B0' },
  { emoji: '🎬', name: 'Entertainment', budget: 1800, spent: 1620, color: '#FFF2A8', dark: '#907020' },
  { emoji: '📚', name: 'Education', budget: 3000, spent: 850, color: '#D8F3DC', dark: '#2D7A50' },
  { emoji: '💰', name: 'Savings', budget: 2000, spent: 2000, color: '#FFD1B3', dark: '#B06030' },
];

export const EXPENSE_CATEGORY_OPTIONS = [
  { emoji: '🍕', name: 'Food & Drinks', color: '#FFB8D4' },
  { emoji: '☕', name: 'Coffee & Snacks', color: '#FFE4C4' },
  { emoji: '🚕', name: 'Transport', color: '#CFEFFF' },
  { emoji: '🛍', name: 'Shopping', color: '#EADCF8' },
  { emoji: '📚', name: 'Education', color: '#D8F3DC' },
  { emoji: '🎬', name: 'Entertainment', color: '#FFF2A8' },
  { emoji: '💊', name: 'Health', color: '#FFE0E0' },
  { emoji: '🎁', name: 'Gifts', color: '#FFD9E8' },
  { emoji: '📱', name: 'Subscriptions', color: '#E8F4FF' },
];
