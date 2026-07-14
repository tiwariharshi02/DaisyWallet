import { useNavigate } from 'react-router-dom';
import Card from '../components/Card';
import ProgressBar from '../components/ProgressBar';
import DonutRing from '../components/DonutRing';
import MiniBarChart from '../components/MiniBarChart';
import { CATEGORIES } from '../data/categories';
import { WEEKLY_SPEND } from '../data/dummyData';

const monthOverMonth = [
  { label: 'Spent', curr: '₹6,279', prev: '₹7,340', up: false },
  { label: 'Saved', curr: '₹5,300', prev: '₹4,100', up: true },
  { label: 'Score', curr: '78', prev: '71', up: true },
];

export default function Analytics() {
  const navigate = useNavigate();

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <div className="flex items-center gap-3 px-6 pt-5 pb-3 flex-shrink-0">
        <button onClick={() => navigate(-1)} className="w-8 h-8 rounded-full bg-[#F0E8F8] flex items-center justify-center text-[#A080C0] hover:bg-[#E8D8F0] transition-colors text-lg font-bold">‹</button>
        <h1 className="text-xl font-bold text-[#7B3F6E]" style={{ fontFamily: 'Fredoka, sans-serif' }}>Analytics 📊</h1>
      </div>

      <div className="overflow-y-auto px-6 pb-8 flex-1 no-scrollbar space-y-5">
        {/* Weekly spend chart */}
        <Card style={{ background: 'white' }}>
          <p className="text-xs font-bold text-[#A060A0] uppercase tracking-wider mb-3">Weekly Spending</p>
          <MiniBarChart data={WEEKLY_SPEND.map((w) => ({ label: w.week, value: w.amount }))} color="#F8A8C8" />
          <p className="text-xs text-[#C0A0C0] mt-2 text-center">July 2026</p>
        </Card>

        {/* Category donut breakdown */}
        <Card style={{ background: 'white' }}>
          <p className="text-xs font-bold text-[#A060A0] uppercase tracking-wider mb-4">Category Breakdown</p>
          <div className="grid grid-cols-2 gap-3">
            {CATEGORIES.slice(0, 4).map((cat) => {
              const pct = Math.round((cat.spent / cat.budget) * 100);
              return (
                <div key={cat.name} className="flex items-center gap-2.5 p-2.5 rounded-2xl" style={{ background: cat.color + '40' }}>
                  <DonutRing value={cat.spent} max={cat.budget} color={cat.dark} size={44} />
                  <div className="min-w-0">
                    <p className="text-[11px] font-bold text-[#7B3F6E] leading-tight">{cat.emoji} {cat.name}</p>
                    <p className="text-xs text-[#A060A0] mt-0.5">{pct}%</p>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>

        {/* Savings growth */}
        <Card style={{ background: 'linear-gradient(135deg, #D8F3DC, #E8F8EC)' }}>
          <p className="text-xs font-bold text-[#2D7A50] uppercase tracking-wider mb-2">Savings Growth 🌱</p>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-3xl font-bold text-[#1B4332]" style={{ fontFamily: 'Fredoka, sans-serif' }}>₹5,300</p>
              <p className="text-xs text-[#2D7A50] mt-0.5">+₹1,200 vs last month</p>
            </div>
            <div className="text-right">
              <p className="text-sm font-bold text-[#2D7A50]">26.5%</p>
              <p className="text-xs text-[#5BAD8A]">of income saved</p>
            </div>
          </div>
          <div className="mt-3 flex gap-1.5 items-end h-10">
            {[2800, 3400, 4100, 5300].map((v, i) => (
              <div key={i} className="flex-1 rounded-t-lg" style={{ height: `${(v / 5300) * 36}px`, background: `rgba(45,122,80,${0.3 + i * 0.2})` }} />
            ))}
          </div>
          <div className="flex justify-between mt-1 text-[10px] text-[#5BAD8A] font-semibold">
            <span>Apr</span><span>May</span><span>Jun</span><span>Jul</span>
          </div>
        </Card>

        {/* Budget utilization */}
        <Card style={{ background: 'white' }}>
          <p className="text-xs font-bold text-[#A060A0] uppercase tracking-wider mb-3">Budget Utilization</p>
          <div className="space-y-3">
            {CATEGORIES.map((cat) => {
              const pct = Math.round((cat.spent / cat.budget) * 100);
              return (
                <div key={cat.name}>
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-xs font-semibold text-[#7B3F6E]">{cat.emoji} {cat.name}</span>
                    <span className="text-xs font-bold" style={{ color: pct > 85 ? '#E07070' : '#5BAD8A' }}>{pct}%</span>
                  </div>
                  <ProgressBar value={cat.spent} max={cat.budget} color={cat.color} />
                </div>
              );
            })}
          </div>
        </Card>

        {/* Monthly comparison */}
        <Card style={{ background: '#FFF0F7', border: '1.5px solid #F8D8EC' }}>
          <p className="text-xs font-bold text-[#A060A0] uppercase tracking-wider mb-3">Month-over-Month</p>
          <div className="grid grid-cols-3 gap-2 text-center">
            {monthOverMonth.map((item) => (
              <div key={item.label} className="p-2.5 rounded-2xl bg-white">
                <p className="text-[10px] text-[#C0A0C0] font-semibold">{item.label}</p>
                <p className="text-sm font-bold text-[#7B3F6E] mt-0.5">{item.curr}</p>
                <p className="text-[10px] mt-0.5" style={{ color: item.up ? '#5BAD8A' : '#E07070' }}>
                  {item.up ? '↑' : '↓'} {item.prev}
                </p>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
