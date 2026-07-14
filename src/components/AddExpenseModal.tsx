import { useState } from 'react';
import type { Expense } from '../types/expense';
import { EXPENSE_CATEGORY_OPTIONS } from '../data/categories';

interface AddExpenseModalProps {
  onClose: () => void;
  onAdd: (e: Expense) => void;
}

export default function AddExpenseModal({ onClose, onAdd }: AddExpenseModalProps) {
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  const [selectedCat, setSelectedCat] = useState(EXPENSE_CATEGORY_OPTIONS[0]);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleSubmit = () => {
    if (!amount || isNaN(Number(amount)) || Number(amount) <= 0) {
      setError('🌸 Please enter a valid amount.');
      return;
    }
    setError('');
    setSuccess(true);
    setTimeout(() => {
      onAdd({
        id: Date.now(),
        emoji: selectedCat.emoji,
        category: selectedCat.name,
        note: note || selectedCat.name,
        amount: Number(amount),
        date: 'Today',
      });
      onClose();
    }, 700);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center" style={{ background: 'rgba(80,20,80,0.25)', backdropFilter: 'blur(6px)' }}>
      <div className="w-full max-w-sm animate-sheet-up rounded-t-[2.5rem] p-6 pb-10" style={{ background: '#FFFCFE' }}>
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-xl font-bold text-[#7B3F6E]" style={{ fontFamily: 'Fredoka, sans-serif' }}>Add Expense 💸</h2>
          <button onClick={onClose} className="w-8 h-8 rounded-full bg-[#F0E8F8] flex items-center justify-center text-[#A080C0] text-lg font-bold hover:bg-[#E8D8F0] transition-colors">×</button>
        </div>

        <div className="rounded-2xl p-4 mb-4 text-center" style={{ background: 'linear-gradient(135deg, #FDE8F2, #F0E0FF)' }}>
          <p className="text-xs font-bold text-[#B080A0] uppercase tracking-wider mb-2">Amount</p>
          <div className="flex items-center justify-center gap-1">
            <span className="text-2xl font-bold text-[#D8A0C0]">₹</span>
            <input
              type="number" value={amount}
              onChange={(e) => { setAmount(e.target.value); setError(''); }}
              placeholder="0"
              className="bg-transparent text-4xl font-bold text-[#7B3F6E] outline-none text-center w-40"
              style={{ fontFamily: 'Fredoka, sans-serif' }}
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5 mb-4">
          {EXPENSE_CATEGORY_OPTIONS.map((c) => (
            <button
              key={c.name}
              onClick={() => setSelectedCat(c)}
              className="rounded-full px-3 py-1.5 text-xs font-bold transition-all"
              style={{
                background: selectedCat.name === c.name ? c.color : 'white',
                color: selectedCat.name === c.name ? '#5A3060' : '#A06080',
                border: `1.5px solid ${selectedCat.name === c.name ? c.color : '#F0D8E8'}`,
                boxShadow: selectedCat.name === c.name ? '0 2px 8px rgba(0,0,0,0.08)' : 'none',
              }}
            >
              {c.emoji} {c.name}
            </button>
          ))}
        </div>

        <div className="mb-4">
          <label className="text-xs font-bold text-[#A060A0] mb-1.5 block uppercase tracking-wide">Note (optional)</label>
          <input
            type="text" value={note} onChange={(e) => setNote(e.target.value)}
            placeholder="What did you spend on?"
            className="w-full rounded-2xl border-2 border-[#F0D8E8] bg-white px-4 py-3 text-sm text-[#7B3F6E] outline-none focus:border-[#F8A8C8] transition-all"
          />
        </div>

        {error && <p className="text-sm text-[#E07070] mb-3 animate-shake">{error}</p>}
        {success && <p className="text-sm text-[#5BAD8A] mb-3 animate-pop-in">🎉 Expense added!</p>}

        <button
          onClick={handleSubmit}
          className="w-full rounded-2xl py-4 font-bold text-white text-base transition-all active:scale-[0.98] hover:shadow-lg"
          style={{ background: 'linear-gradient(135deg, #F8A8C8, #C870A8)' }}
        >
          Add Expense ✨
        </button>
      </div>
    </div>
  );
}
