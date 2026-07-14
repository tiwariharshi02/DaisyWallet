import type { Expense } from '../types/expense';
import type { Goal } from '../types/goal';

export const INITIAL_EXPENSES: Expense[] = [
  { id: 1, emoji: '🍕', category: 'Food & Drinks', note: 'Pizza with friends', amount: 320, date: 'Today' },
  { id: 2, emoji: '☕', category: 'Coffee & Snacks', note: 'Café latte', amount: 80, date: 'Today' },
  { id: 3, emoji: '🚕', category: 'Transport', note: 'Uber to college', amount: 130, date: 'Yesterday' },
  { id: 4, emoji: '📚', category: 'Education', note: 'Textbook PDF', amount: 299, date: 'Yesterday' },
  { id: 5, emoji: '🛍', category: 'Shopping', note: 'Aesthetic stationery', amount: 450, date: '10 Jul' },
  { id: 6, emoji: '🎬', category: 'Entertainment', note: 'Movie ticket', amount: 220, date: '9 Jul' },
  { id: 7, emoji: '💊', category: 'Health', note: 'Vitamins', amount: 180, date: '8 Jul' },
];

export const INITIAL_GOALS: Goal[] = [
  { id: 1, emoji: '👗', name: 'Pink Dress', target: 1500, saved: 900, daysLeft: 10, color: '#F8C8DC' },
  { id: 2, emoji: '🎧', name: 'Headphones', target: 6000, saved: 2100, daysLeft: 45, color: '#CFEFFF' },
  { id: 3, emoji: '✈️', name: 'Goa Trip', target: 12000, saved: 4800, daysLeft: 60, color: '#D8F3DC' },
];

export const WEEKLY_SPEND = [
  { week: 'W1', amount: 3200 },
  { week: 'W2', amount: 2840 },
  { week: 'W3', amount: 4100 },
  { week: 'W4', amount: 1680 },
];

export const AI_CHAT_RESPONSES: Record<string, string> = {
  food: "🍕 You spent ₹2,840 on food this month — that's 47% of your food budget. You're doing okay, but try keeping it under ₹1,500 for the rest of the month! 🌸",
  shopping: "🛍 Shopping spend: ₹900 of your ₹2,000 budget. You have ₹1,100 left — but your dress goal needs ₹600 more, so maybe hold off on new hauls? 💕",
  budget: "💰 Your safe spend for today is ₹640. You can comfortably treat yourself to a café visit! ✨",
  savings: "🌱 You've saved ₹5,300 this month — that's 26.5% of your income. Incredible progress! 🎉",
  afford: "👗 A ₹1,500 dress right now? You can technically afford it, but it would dip into your savings this month. Wait 10 more days and hit your dress goal instead! 🌸",
  default: "🌼 Hmm, let me think about that! I'm still learning, but I'm here to help you make smart money moves. Ask me about spending, budgets, or goals! 💕",
};

export const MONTHLY_BALANCE = 18500;
