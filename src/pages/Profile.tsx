import { useNavigate } from 'react-router-dom';
import Card from '../components/Card';
import DaisyMascot from '../components/DaisyMascot';
import DonutRing from '../components/DonutRing';
import ProgressBar from '../components/ProgressBar';

const score = 78;

const scoreBreakdown = [
  { label: 'Budget Discipline', value: 85, color: '#F8C8DC' },
  { label: 'Savings Progress', value: 90, color: '#D8F3DC' },
  { label: 'Goal Completion', value: 60, color: '#CFEFFF' },
  { label: 'Spending Consistency', value: 75, color: '#EADCF8' },
  { label: 'Smart Habits', value: 70, color: '#FFF2A8' },
];

const achievements = [
  { emoji: '🌸', name: 'First Expense Logged', earned: true },
  { emoji: '🔥', name: '7-Day Streak', earned: true },
  { emoji: '💰', name: 'First ₹1,000 Saved', earned: true },
  { emoji: '🎯', name: 'Goal Achieved', earned: false },
  { emoji: '⭐', name: 'Budget Boss', earned: false },
  { emoji: '🌼', name: 'Smart Saver', earned: false },
];

export default function Profile() {
  const navigate = useNavigate();

  return (
    <div className="space-y-4">
      {/* Profile header */}
      <Card style={{ background: 'linear-gradient(135deg, #F0A8C8 0%, #C888D8 60%, #90B0F0 100%)', boxShadow: '0 6px 24px rgba(160,80,200,0.25)' }}>
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-full flex-shrink-0 overflow-hidden" style={{ background: 'white' }}>
            <DaisyMascot size={64} mood="happy" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white" style={{ fontFamily: 'Fredoka, sans-serif' }}>Harshi Sharma</h2>
            <p className="text-sm text-white/70 mt-0.5">College Student · July 2026</p>
            <div className="mt-1.5 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/25">
              <span className="text-xs">🌸</span>
              <span className="text-xs font-bold text-white">Smart Saver</span>
            </div>
          </div>
        </div>
      </Card>

      {/* Financial score */}
      <Card style={{ background: 'white' }}>
        <div className="flex items-center justify-between mb-3">
          <p className="text-xs font-bold text-[#A060A0] uppercase tracking-wider">Financial Score</p>
          <button onClick={() => navigate('/report')} className="text-xs font-bold text-[#D870A8] hover:text-[#C060A0] transition-colors">
            Full Report ›
          </button>
        </div>
        <div className="flex items-center gap-4 mb-4">
          <div className="relative flex-shrink-0">
            <DonutRing value={score} max={100} color="#F8A8C8" size={84} />
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-xl font-bold text-[#7B3F6E]" style={{ fontFamily: 'Fredoka, sans-serif' }}>{score}</span>
              <span className="text-[8px] text-[#C0A0C0] font-bold">/100</span>
            </div>
          </div>
          <div>
            <p className="font-bold text-[#6A2E60]">Great job this month! 🌸</p>
            <p className="text-xs text-[#A06080] mt-1 leading-relaxed">Saving consistently and managing budgets well. Keep it up!</p>
          </div>
        </div>
        <div className="space-y-2.5">
          {scoreBreakdown.map((item) => (
            <div key={item.label}>
              <div className="flex justify-between mb-1 text-xs">
                <span className="text-[#6A2E60] font-semibold">{item.label}</span>
                <span className="text-[#A06080] font-bold">{item.value}/100</span>
              </div>
              <ProgressBar value={item.value} max={100} color={item.color} />
            </div>
          ))}
        </div>
      </Card>

      {/* Achievements */}
      <div>
        <h2 className="text-base font-bold text-[#6A2E60] mb-3" style={{ fontFamily: 'Fredoka, sans-serif' }}>Achievements 🏆</h2>
        <div className="grid grid-cols-3 gap-2.5">
          {achievements.map((a) => (
            <div key={a.name} className="rounded-2xl p-3 text-center transition-all" style={{
              background: a.earned ? '#FFF0F7' : '#F8F4FC',
              border: `1.5px solid ${a.earned ? '#F8C8DC' : '#E8D8F0'}`,
              opacity: a.earned ? 1 : 0.5,
            }}>
              <p className="text-2xl mb-1">{a.emoji}</p>
              <p className="text-[10px] font-bold text-[#6A2E60] leading-tight">{a.name}</p>
              {!a.earned && <p className="text-[9px] text-[#C0A0B8] mt-0.5">Locked 🔒</p>}
            </div>
          ))}
        </div>
      </div>

      {/* Settings */}
      <Card style={{ background: 'white' }}>
        <h2 className="font-bold text-[#6A2E60] mb-3" style={{ fontFamily: 'Fredoka, sans-serif' }}>Settings ⚙️</h2>
        <div className="space-y-0.5">
          {[
            { emoji: '✏️', label: 'Edit Profile' },
            { emoji: '🔔', label: 'Notifications' },
            { emoji: '🏷️', label: 'Manage Categories' },
            { emoji: '💱', label: 'Currency' },
            { emoji: '📤', label: 'Export Data' },
            { emoji: '🔒', label: 'Privacy & Security' },
          ].map((item) => (
            <button key={item.label} className="w-full flex items-center gap-3 px-2 py-2.5 rounded-2xl hover:bg-[#FFF0F7] transition-colors text-left group">
              <span className="text-lg w-7 text-center">{item.emoji}</span>
              <span className="text-sm font-semibold text-[#6A2E60] flex-1">{item.label}</span>
              <span className="text-[#D0A0C0] text-sm group-hover:translate-x-0.5 transition-transform">›</span>
            </button>
          ))}
        </div>
      </Card>
    </div>
  );
}
