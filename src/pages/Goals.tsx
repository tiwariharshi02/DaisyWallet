import { useState } from 'react';
import Card from '../components/Card';
import GoalCard from '../components/GoalCard';
import DaisyMascot from '../components/DaisyMascot';
import PillButton from '../ui/Button';
import AffordModal from '../components/AffordModal';
import { useAppData } from '../context/useAppData';

export default function Goals() {
  const { goals } = useAppData();
  const [showAfford, setShowAfford] = useState(false);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between pt-1">
        <h1 className="text-2xl font-bold text-[#6A2E60]" style={{ fontFamily: 'Fredoka, sans-serif' }}>Goals 🎯</h1>
        <PillButton size="sm">+ New Goal</PillButton>
      </div>

      {goals.map((goal) => (
        <GoalCard key={goal.id} goal={goal} />
      ))}

      {/* Can I Afford This? */}
      <button
        onClick={() => setShowAfford(true)}
        className="w-full rounded-3xl p-5 text-left transition-all active:scale-[0.98]"
        style={{ background: 'linear-gradient(135deg, #FDE8F2, #F0E0FF)', border: '1.5px solid #F0C8E8', boxShadow: '0 2px 16px rgba(160,80,160,0.1)' }}
      >
        <div className="flex items-center gap-3">
          <DaisyMascot size={52} mood="thinking" />
          <div>
            <p className="font-bold text-[#7B3F6E] text-lg" style={{ fontFamily: 'Fredoka, sans-serif' }}>Can I Afford This? 🛍</p>
            <p className="text-xs text-[#A06080] mt-0.5">Ask Daisy before any purchase!</p>
          </div>
          <span className="text-[#D0A0C8] text-xl ml-auto">→</span>
        </div>
      </button>

      {/* Empty state / add another goal */}
      <Card style={{ background: '#FFF0F7', border: '1.5px dashed #F8C8DC' }} className="text-center py-6">
        <p className="text-3xl mb-2">✨</p>
        <p className="font-bold text-[#A06080]" style={{ fontFamily: 'Fredoka, sans-serif' }}>Start a new goal!</p>
        <p className="text-xs text-[#C49BB8] mt-1">Dream big, save smart 🌸</p>
        <PillButton className="mt-4" size="sm">Create Goal</PillButton>
      </Card>

      {showAfford && <AffordModal onClose={() => setShowAfford(false)} />}
    </div>
  );
}
