import { useNavigate } from 'react-router-dom';
import Card from '../components/Card';
import DonutRing from '../components/DonutRing';
import ProgressBar from '../components/ProgressBar';
import DaisyMascot from '../components/DaisyMascot';
import PillButton from '../ui/Button';
import { CATEGORIES } from '../data/categories';

const score = 78;

const insights = [
  { emoji: '✨', text: 'You stayed within budget 19 out of 31 days this month!', color: '#D8F3DC' },
  { emoji: '⚠️', text: 'Entertainment is at 90% — ease up a little next month.', color: '#FFF2A8' },
  { emoji: '🎯', text: "You're on track to hit your Pink Dress goal in 10 days!", color: '#FFD9E8' },
  { emoji: '🌱', text: 'Savings rate of 26.5% is above the recommended 20%!', color: '#CFEFFF' },
];

const achievements = [
  { emoji: '🌸', name: 'First Expense Logged', earned: true },
  { emoji: '🔥', name: '7-Day Streak', earned: true },
  { emoji: '💰', name: 'First ₹1,000 Saved', earned: true },
  { emoji: '🎯', name: 'Goal Achieved', earned: false },
  { emoji: '⭐', name: 'Budget Boss', earned: false },
  { emoji: '🌼', name: 'Smart Saver', earned: false },
];

export default function Report() {
  const navigate = useNavigate();

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <div className="flex items-center gap-3 px-6 pt-5 pb-3 flex-shrink-0">
        <button onClick={() => navigate(-1)} className="w-8 h-8 rounded-full bg-[#F0E8F8] flex items-center justify-center text-[#A080C0] hover:bg-[#E8D8F0] transition-colors text-lg font-bold">‹</button>
        <h1 className="text-xl font-bold text-[#7B3F6E]" style={{ fontFamily: 'Fredoka, sans-serif' }}>Monthly Report ⭐</h1>
      </div>

      <div className="overflow-y-auto px-6 pb-8 flex-1 no-scrollbar space-y-5">
        {/* Financial Score */}
        <Card style={{ background: 'linear-gradient(135deg, #FDE8F2, #F0E0FF)' }}>
          <p className="text-xs font-bold text-[#A060A0] uppercase tracking-wider mb-4 text-center">Financial Health Score</p>
          <div className="flex items-center gap-5">
            <div className="relative flex-shrink-0">
              <DonutRing value={score} max={100} color="#F8A8C8" size={96} />
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-2xl font-bold text-[#7B3F6E]" style={{ fontFamily: 'Fredoka, sans-serif' }}>{score}</span>
                <span className="text-[9px] text-[#C0A0C0] font-bold">/100</span>
              </div>
            </div>
            <div>
              <p className="font-bold text-[#7B3F6E]" style={{ fontFamily: 'Fredoka, sans-serif' }}>Great Job! 🎉</p>
              <p className="text-xs text-[#906080] mt-1 leading-relaxed">Saving consistently, managing budgets well. Keep it up!</p>
              <div className="mt-2 inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold" style={{ background: '#FFF0F7', color: '#D060A0' }}>
                🌸 Smart Saver
              </div>
            </div>
          </div>
        </Card>

        {/* Financial Personality */}
        <Card style={{ background: 'linear-gradient(135deg, #EADCF8, #F8C8DC)' }}>
          <p className="text-xs font-bold text-[#7B5EA7] uppercase tracking-wider mb-2">July Personality</p>
          <div className="flex items-center gap-3">
            <span className="text-3xl">🌸</span>
            <div>
              <p className="font-bold text-[#7B3F6E] text-lg" style={{ fontFamily: 'Fredoka, sans-serif' }}>The Smart Saver</p>
              <p className="text-xs text-[#906080]">You resist impulse buys and prioritize your goals. You're building great habits!</p>
            </div>
          </div>
        </Card>

        {/* Category spending */}
        <Card style={{ background: 'white' }}>
          <p className="text-xs font-bold text-[#A060A0] uppercase tracking-wider mb-3">Spending Breakdown</p>
          <div className="space-y-3">
            {CATEGORIES.map((cat) => {
              const pct = Math.round((cat.spent / cat.budget) * 100);
              return (
                <div key={cat.name} className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl flex items-center justify-center text-base flex-shrink-0" style={{ background: cat.color + '60' }}>
                    {cat.emoji}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between text-xs mb-1">
                      <span className="font-semibold text-[#7B3F6E]">{cat.name}</span>
                      <span className="text-[#A060A0]">₹{cat.spent.toLocaleString('en-IN')} / ₹{cat.budget.toLocaleString('en-IN')}</span>
                    </div>
                    <ProgressBar value={cat.spent} max={cat.budget} color={cat.color} />
                  </div>
                  <span className="text-xs font-bold flex-shrink-0" style={{ color: pct > 85 ? '#E07070' : '#5BAD8A' }}>{pct}%</span>
                </div>
              );
            })}
          </div>
        </Card>

        {/* Daisy AI Insights */}
        <Card style={{ background: '#FFFCFE', border: '1.5px solid #F0D8EC' }}>
          <div className="flex items-center gap-2 mb-3">
            <DaisyMascot size={28} mood="thinking" />
            <p className="text-xs font-bold text-[#A060A0] uppercase tracking-wider">Daisy's Insights</p>
          </div>
          <div className="space-y-2">
            {insights.map((ins, i) => (
              <div key={i} className="flex items-start gap-2.5 p-2.5 rounded-2xl" style={{ background: ins.color + '80' }}>
                <span className="text-base flex-shrink-0">{ins.emoji}</span>
                <p className="text-xs font-semibold text-[#7B3F6E] leading-relaxed">{ins.text}</p>
              </div>
            ))}
          </div>
        </Card>

        {/* Highlights */}
        <div className="grid grid-cols-2 gap-3">
          <Card style={{ background: '#D8F3DC' }}>
            <p className="text-xs font-bold text-[#2D7A50]">Best Day 🏆</p>
            <p className="text-lg font-bold text-[#1B4332] mt-1" style={{ fontFamily: 'Fredoka, sans-serif' }}>July 5</p>
            <p className="text-xs text-[#2D7A50]">Only ₹80 spent!</p>
          </Card>
          <Card style={{ background: '#FFD9E8' }}>
            <p className="text-xs font-bold text-[#A0405A]">Most Spent 🛍</p>
            <p className="text-lg font-bold text-[#7B2040] mt-1" style={{ fontFamily: 'Fredoka, sans-serif' }}>Food</p>
            <p className="text-xs text-[#A0405A]">₹2,840 total</p>
          </Card>
        </div>

        {/* Achievements */}
        <div>
          <p className="text-xs font-bold text-[#A060A0] uppercase tracking-wider mb-3">Achievements This Month</p>
          <div className="grid grid-cols-3 gap-2">
            {achievements.map((a) => (
              <div key={a.name} className="rounded-2xl p-3 text-center transition-all" style={{
                background: a.earned ? '#FFF0F7' : '#F8F4FC',
                border: `1.5px solid ${a.earned ? '#F8C8DC' : '#E8D8F0'}`,
                opacity: a.earned ? 1 : 0.5,
              }}>
                <p className="text-2xl mb-1">{a.emoji}</p>
                <p className="text-[10px] font-bold text-[#7B3F6E] leading-tight">{a.name}</p>
                {!a.earned && <p className="text-[9px] text-[#C0A0B8] mt-0.5">Locked 🔒</p>}
              </div>
            ))}
          </div>
        </div>

        {/* Share card */}
        <Card style={{ background: 'linear-gradient(135deg, #F8C8DC, #EADCF8, #CFEFFF)' }}>
          <div className="text-center py-2">
            <p className="text-sm font-bold text-[#7B3F6E]" style={{ fontFamily: 'Fredoka, sans-serif' }}>Share Your Achievement!</p>
            <p className="text-xs text-[#9060A0] mt-1 mb-3">Show off your 78/100 score 🌸</p>
            <PillButton size="sm" className="mx-auto">Share Card ✨</PillButton>
          </div>
        </Card>
      </div>
    </div>
  );
}
