import { useNavigate } from 'react-router-dom';
import DaisyMascot from '../components/DaisyMascot';
import Card from '../components/Card';
import ProgressBar from '../components/ProgressBar';
import ExpenseCard from '../components/ExpenseCard';
import { useAppData } from '../context/useAppData';
import { CATEGORIES } from '../data/categories';
import { getGreeting } from '../utils/helpers';

export default function Dashboard() {
  const navigate = useNavigate();
  const { expenses, goals, monthlyBalance } = useAppData();

  const totalSpent = expenses.reduce((s, e) => s + e.amount, 0);
  const remaining = monthlyBalance - totalSpent;
  const spentPct = Math.round((totalSpent / monthlyBalance) * 100);
  const greeting = getGreeting();

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-start justify-between pt-1">
        <div>
          <p className="text-xs font-bold text-[#C49BB8] uppercase tracking-wider">{greeting}</p>
          <h1 className="text-3xl font-bold text-[#6A2E60] leading-tight mt-0.5" style={{ fontFamily: 'Fredoka, sans-serif' }}>
            Harshi! 💕
          </h1>
        </div>
        <div className="w-11 h-11 rounded-full overflow-hidden flex-shrink-0" style={{ background: 'linear-gradient(135deg, #F8C8DC, #EADCF8)' }}>
          <DaisyMascot size={44} mood="happy" />
        </div>
      </div>

      {/* Hero balance card */}
      <div className="rounded-3xl p-5 relative overflow-hidden" style={{
        background: 'linear-gradient(135deg, #F0A8C8 0%, #C888D8 50%, #90B0F0 100%)',
        boxShadow: '0 8px 32px rgba(160,80,200,0.3)',
      }}>
        <div className="absolute -top-8 -right-8 w-36 h-36 rounded-full opacity-20" style={{ background: 'white' }} />
        <div className="absolute -bottom-12 -left-6 w-32 h-32 rounded-full opacity-15" style={{ background: 'white' }} />

        <p className="text-xs font-bold text-white/70 uppercase tracking-widest mb-1">Monthly Balance</p>
        <p className="text-5xl font-bold text-white relative" style={{ fontFamily: 'Fredoka, sans-serif' }}>
          ₹{remaining.toLocaleString('en-IN')}
        </p>
        <p className="text-sm text-white/70 mt-1 relative">of ₹{monthlyBalance.toLocaleString('en-IN')} total</p>

        <div className="mt-4 h-2 rounded-full bg-white/25 overflow-hidden relative">
          <div className="h-full rounded-full transition-all duration-700" style={{ width: `${spentPct}%`, background: 'white' }} />
        </div>
        <div className="flex justify-between mt-2 text-xs text-white/70 relative font-semibold">
          <span>Spent ₹{totalSpent.toLocaleString('en-IN')}</span>
          <span>July 2026 · {spentPct}%</span>
        </div>
      </div>

      {/* Quick stats */}
      <div className="grid grid-cols-3 gap-2.5">
        <Card style={{ background: '#FFF2A8' }} className="text-center py-3">
          <p className="text-[10px] font-bold text-[#8A7020] uppercase tracking-wider">Today</p>
          <p className="text-xl font-bold text-[#5A4810] mt-1" style={{ fontFamily: 'Fredoka, sans-serif' }}>₹640</p>
          <p className="text-[10px] text-[#8A7020] mt-0.5">safe to spend</p>
        </Card>
        <Card style={{ background: '#D8F3DC' }} className="text-center py-3">
          <p className="text-[10px] font-bold text-[#2D6A4F] uppercase tracking-wider">Saved</p>
          <p className="text-xl font-bold text-[#1B4332] mt-1" style={{ fontFamily: 'Fredoka, sans-serif' }}>₹5.3k</p>
          <p className="text-[10px] text-[#2D6A4F] mt-0.5">this month 🌱</p>
        </Card>
        <Card style={{ background: '#EADCF8' }} className="text-center py-3">
          <p className="text-[10px] font-bold text-[#6040A0] uppercase tracking-wider">Score</p>
          <p className="text-xl font-bold text-[#4A2880] mt-1" style={{ fontFamily: 'Fredoka, sans-serif' }}>78</p>
          <p className="text-[10px] text-[#6040A0] mt-0.5">out of 100 ⭐</p>
        </Card>
      </div>

      {/* Daisy tip */}
      <Card style={{ background: '#FFFCFE', border: '1.5px solid #F0D8EC' }}>
        <div className="flex gap-3 items-start">
          <div className="animate-float flex-shrink-0">
            <DaisyMascot size={40} mood="excited" />
          </div>
          <div className="flex-1">
            <p className="text-[10px] font-bold text-[#B060A0] uppercase tracking-widest mb-1">Daisy's Tip for Today</p>
            <p className="text-sm text-[#6A3060] leading-relaxed font-semibold">You stayed within budget today! Reducing food delivery twice a week could save ₹800 this month. 🌱</p>
          </div>
        </div>
      </Card>

      {/* Quick access buttons */}
      <div className="grid grid-cols-2 gap-2.5">
        <button onClick={() => navigate('/analytics')} className="rounded-2xl p-4 text-left transition-all active:scale-[0.97]" style={{ background: 'linear-gradient(135deg, #CFEFFF, #B8E0FF)', boxShadow: '0 2px 12px rgba(100,160,220,0.15)' }}>
          <span className="text-2xl">📊</span>
          <p className="text-sm font-bold text-[#1A5080] mt-2">Analytics</p>
          <p className="text-xs text-[#4080A0]">View spending trends</p>
        </button>
        <button onClick={() => navigate('/report')} className="rounded-2xl p-4 text-left transition-all active:scale-[0.97]" style={{ background: 'linear-gradient(135deg, #EADCF8, #D8C8F0)', boxShadow: '0 2px 12px rgba(140,80,200,0.15)' }}>
          <span className="text-2xl">⭐</span>
          <p className="text-sm font-bold text-[#4A2080] mt-2">Monthly Report</p>
          <p className="text-xs text-[#7040A0]">Score: 78/100</p>
        </button>
      </div>

      {/* Category budgets */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-base font-bold text-[#6A2E60]" style={{ fontFamily: 'Fredoka, sans-serif' }}>Budget Overview</h2>
          <span className="text-[10px] font-bold text-[#C49BB8] uppercase tracking-wide">July 2026</span>
        </div>
        <div className="space-y-2">
          {CATEGORIES.map((cat) => {
            const pct = Math.round((cat.spent / cat.budget) * 100);
            return (
              <Card key={cat.name} className="flex items-center gap-3 py-3" style={{ background: 'white' }}>
                <div className="w-10 h-10 rounded-2xl flex items-center justify-center text-lg flex-shrink-0" style={{ background: cat.color + '80' }}>
                  {cat.emoji}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-center mb-1.5">
                    <p className="text-sm font-bold text-[#6A2E60] truncate">{cat.name}</p>
                    <p className="text-xs font-bold ml-2 flex-shrink-0" style={{ color: pct > 85 ? '#E07070' : '#A06080' }}>
                      {pct}%
                    </p>
                  </div>
                  <ProgressBar value={cat.spent} max={cat.budget} color={cat.color} />
                  <p className="text-[10px] text-[#C0A0B8] mt-1">₹{cat.spent.toLocaleString()} / ₹{cat.budget.toLocaleString()}</p>
                </div>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Goal preview */}
      <div>
        <h2 className="text-base font-bold text-[#6A2E60] mb-3" style={{ fontFamily: 'Fredoka, sans-serif' }}>Savings Goals 🎯</h2>
        <div className="space-y-2.5">
          {goals.slice(0, 2).map((goal) => {
            const pct = Math.round((goal.saved / goal.target) * 100);
            return (
              <Card key={goal.id} style={{ background: goal.color + '55', border: `1.5px solid ${goal.color}` }}>
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl flex-shrink-0" style={{ background: goal.color }}>
                    {goal.emoji}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-center mb-1.5">
                      <p className="font-bold text-[#6A2E60]" style={{ fontFamily: 'Fredoka, sans-serif' }}>{goal.name}</p>
                      <p className="text-sm font-bold text-[#A06080]">{pct}%</p>
                    </div>
                    <ProgressBar value={goal.saved} max={goal.target} color="#F8A8C8" />
                    <div className="flex justify-between mt-1.5 text-[10px] text-[#A06080]">
                      <span>₹{goal.saved.toLocaleString('en-IN')} saved</span>
                      <span>{goal.daysLeft} days left</span>
                    </div>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Recent transactions */}
      <div>
        <h2 className="text-base font-bold text-[#6A2E60] mb-3" style={{ fontFamily: 'Fredoka, sans-serif' }}>Recent Transactions</h2>
        <div className="space-y-2">
          {expenses.slice(0, 4).map((exp) => (
            <ExpenseCard key={exp.id} expense={exp} />
          ))}
        </div>
      </div>
    </div>
  );
}
