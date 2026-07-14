import { useState } from 'react';
import DaisyMascot from '../components/DaisyMascot';
import Card from '../components/Card';
import ExpenseCard from '../components/ExpenseCard';
import PillButton from '../ui/Button';
import { useAppData } from '../context/useAppData';
import AddExpenseModal from '../components/AddExpenseModal';

const categories = ['All', 'Food & Drinks', 'Coffee & Snacks', 'Transport', 'Shopping', 'Education', 'Entertainment', 'Health'];

export default function Expenses() {
  const { expenses, addExpense } = useAppData();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('All');
  const [showAdd, setShowAdd] = useState(false);

  const filtered = expenses.filter((e) => {
    const matchSearch = e.note.toLowerCase().includes(search.toLowerCase()) || e.category.toLowerCase().includes(search.toLowerCase());
    const matchFilter = filter === 'All' || e.category === filter;
    return matchSearch && matchFilter;
  });

  const total = filtered.reduce((s, e) => s + e.amount, 0);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between pt-1">
        <h1 className="text-2xl font-bold text-[#6A2E60]" style={{ fontFamily: 'Fredoka, sans-serif' }}>Expenses 💸</h1>
        <PillButton onClick={() => setShowAdd(true)} size="sm">+ Add</PillButton>
      </div>

      {/* Search */}
      <div className="relative">
        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[#C49BB8] text-sm">🔍</span>
        <input
          value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search expenses..."
          className="w-full rounded-2xl border-2 border-[#F0D8E8] bg-white pl-10 pr-4 py-3 text-sm text-[#6A2E60] outline-none focus:border-[#F8A8C8] transition-all"
        />
      </div>

      {/* Filter chips */}
      <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
        {categories.map((cat) => (
          <button
            key={cat} onClick={() => setFilter(cat)}
            className="flex-shrink-0 rounded-full px-3.5 py-1.5 text-xs font-bold transition-all"
            style={{
              background: filter === cat ? 'linear-gradient(135deg, #F8A8C8, #D870A8)' : 'white',
              color: filter === cat ? 'white' : '#A06080',
              border: `1.5px solid ${filter === cat ? 'transparent' : '#F0D8E8'}`,
              boxShadow: filter === cat ? '0 2px 8px rgba(200,80,160,0.25)' : 'none',
            }}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Total summary */}
      <Card style={{ background: 'linear-gradient(135deg, #F0A8C8, #C888D8)', boxShadow: '0 4px 20px rgba(180,80,200,0.2)' }}>
        <p className="text-xs font-bold text-white/70 uppercase tracking-wider">Total {filter !== 'All' ? filter : ''} Spent</p>
        <p className="text-3xl font-bold text-white mt-1" style={{ fontFamily: 'Fredoka, sans-serif' }}>₹{total.toLocaleString('en-IN')}</p>
        <p className="text-xs text-white/70 mt-0.5">{filtered.length} transaction{filtered.length !== 1 ? 's' : ''}</p>
      </Card>

      {/* Transaction list */}
      {filtered.length === 0 ? (
        <div className="text-center py-12">
          <DaisyMascot size={72} mood="thinking" className="mx-auto" />
          <p className="text-[#A06080] font-bold mt-3">No expenses here yet!</p>
          <p className="text-xs text-[#C49BB8] mt-1">Add your first expense ✨</p>
          <PillButton className="mt-4" onClick={() => setShowAdd(true)}>+ Add Expense</PillButton>
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map((exp) => (
            <ExpenseCard key={exp.id} expense={exp} />
          ))}
        </div>
      )}

      {showAdd && <AddExpenseModal onClose={() => setShowAdd(false)} onAdd={addExpense} />}
    </div>
  );
}
