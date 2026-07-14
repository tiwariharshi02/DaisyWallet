import type { Goal } from '../types/goal';
import Card from './Card';
import DonutRing from './DonutRing';

interface GoalCardProps {
  goal: Goal;
}

export default function GoalCard({ goal }: GoalCardProps) {
  const pct = Math.round((goal.saved / goal.target) * 100);
  const remaining = goal.target - goal.saved;
  const perDay = Math.ceil(remaining / goal.daysLeft);
  const ringColor = goal.color === '#F8C8DC' ? '#D870A8' : goal.color === '#CFEFFF' ? '#5090C8' : '#48A070';

  return (
    <Card style={{ background: goal.color + '44', border: `1.5px solid ${goal.color}` }}>
      <div className="flex items-start gap-3 mb-3">
        <div className="w-14 h-14 rounded-2xl flex items-center justify-center text-2xl flex-shrink-0" style={{ background: goal.color }}>
          {goal.emoji}
        </div>
        <div className="flex-1">
          <p className="font-bold text-[#6A2E60] text-lg leading-tight" style={{ fontFamily: 'Fredoka, sans-serif' }}>{goal.name}</p>
          <p className="text-xs text-[#A06080] mt-0.5">{goal.daysLeft} days left to reach goal</p>
        </div>
        <div className="text-center flex-shrink-0">
          <DonutRing value={goal.saved} max={goal.target} color={ringColor} size={52} label={`${pct}%`} />
        </div>
      </div>

      <div className="h-3 rounded-full bg-white/60 overflow-hidden mb-2">
        <div className="h-full rounded-full transition-all duration-700" style={{ width: `${pct}%`, background: `linear-gradient(90deg, ${goal.color}, ${goal.color}99)` }} />
      </div>
      <div className="flex justify-between text-xs text-[#A06080] font-semibold mb-3">
        <span>₹{goal.saved.toLocaleString('en-IN')} saved</span>
        <span>₹{remaining.toLocaleString('en-IN')} to go</span>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div className="p-3 rounded-2xl text-center bg-white/60">
          <p className="text-[10px] text-[#A06080] font-bold uppercase">Per Day</p>
          <p className="text-base font-bold text-[#6A2E60] mt-0.5" style={{ fontFamily: 'Fredoka, sans-serif' }}>₹{perDay}</p>
        </div>
        <div className="p-3 rounded-2xl text-center bg-white/60">
          <p className="text-[10px] text-[#A06080] font-bold uppercase">Per Week</p>
          <p className="text-base font-bold text-[#6A2E60] mt-0.5" style={{ fontFamily: 'Fredoka, sans-serif' }}>₹{perDay * 7}</p>
        </div>
      </div>

      <div className="mt-2.5 p-2.5 rounded-2xl bg-white/60 flex items-center gap-2">
        <span className="text-sm">💡</span>
        <p className="text-xs font-semibold text-[#7B3F6E]">Skip 2 café visits = +₹{perDay * 2} towards {goal.name}</p>
      </div>
    </Card>
  );
}
