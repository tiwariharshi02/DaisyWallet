import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import DaisyMascot from '../components/DaisyMascot';

const catSuggestions = [
  { emoji: '🍕', name: 'Food & Drinks', pct: 32, color: '#FFB8D4' },
  { emoji: '🚕', name: 'Transport', pct: 10, color: '#CFEFFF' },
  { emoji: '🛍', name: 'Shopping', pct: 14, color: '#EADCF8' },
  { emoji: '🎬', name: 'Entertainment', pct: 12, color: '#FFF2A8' },
  { emoji: '📚', name: 'Education', pct: 20, color: '#D8F3DC' },
  { emoji: '💰', name: 'Savings', pct: 12, color: '#FFD1B3' },
];

export default function BudgetSetup() {
  const navigate = useNavigate();
  const [budget, setBudget] = useState('18500');
  const total = Number(budget) || 0;

  return (
    <div className="flex-1 flex flex-col overflow-y-auto px-6 py-6 no-scrollbar">
      <div className="text-center mb-6">
        <DaisyMascot size={72} mood="happy" />
        <h2 className="text-2xl font-bold text-[#7B3F6E] mt-3" style={{ fontFamily: 'Fredoka, sans-serif' }}>Budget Setup 💰</h2>
        <p className="text-sm text-[#A080B0] mt-1">What's your monthly income or allowance?</p>
      </div>

      <div className="mb-5">
        <label className="text-xs font-bold text-[#A060A0] mb-2 block uppercase tracking-wide">Monthly Budget (₹)</label>
        <div className="relative">
          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-2xl font-bold text-[#D8A0C0]">₹</span>
          <input
            type="number" value={budget} onChange={(e) => setBudget(e.target.value)}
            className="w-full rounded-2xl border-2 border-[#F0D8E8] bg-white pl-10 pr-4 py-4 text-2xl font-bold text-[#7B3F6E] outline-none focus:border-[#F8A8C8] transition-all"
          />
        </div>
      </div>

      <div className="mb-6">
        <p className="text-xs font-bold text-[#A060A0] mb-3 uppercase tracking-wide">Suggested Breakdown</p>
        <div className="space-y-2.5">
          {catSuggestions.map((c) => (
            <div key={c.name} className="flex items-center gap-3 p-3 rounded-2xl" style={{ background: c.color + '40' }}>
              <span className="text-lg w-7 text-center">{c.emoji}</span>
              <span className="text-sm font-semibold text-[#7B3F6E] flex-1">{c.name}</span>
              <span className="text-sm font-bold text-[#A060A0]">₹{Math.round((total * c.pct) / 100).toLocaleString('en-IN')}</span>
              <span className="text-xs text-[#C0A0C0]">{c.pct}%</span>
            </div>
          ))}
        </div>
      </div>

      <button
        onClick={() => navigate('/dashboard')}
        className="w-full py-4 rounded-2xl font-bold text-white text-base transition-all active:scale-[0.98] hover:shadow-lg"
        style={{ background: 'linear-gradient(135deg, #F8A8C8, #C870A8)' }}
      >
        Start My Journey! 🌸
      </button>
    </div>
  );
}
