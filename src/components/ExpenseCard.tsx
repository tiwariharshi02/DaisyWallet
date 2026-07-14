import type { Expense } from '../types/expense';
import Card from './Card';

interface ExpenseCardProps {
  expense: Expense;
}

export default function ExpenseCard({ expense }: ExpenseCardProps) {
  return (
    <Card className="flex items-center gap-3" style={{ background: 'white' }}>
      <div className="w-11 h-11 rounded-2xl flex items-center justify-center text-xl flex-shrink-0" style={{ background: '#FFF0F7' }}>
        {expense.emoji}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-bold text-[#6A2E60] truncate">{expense.note}</p>
        <p className="text-[10px] text-[#C49BB8] font-semibold">{expense.category} · {expense.date}</p>
      </div>
      <p className="text-sm font-bold text-[#D05080] flex-shrink-0">−₹{expense.amount}</p>
    </Card>
  );
}
