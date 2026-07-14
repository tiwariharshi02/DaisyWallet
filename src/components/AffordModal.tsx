import { useState } from 'react';
import Sheet from './Sheet';
import Card from './Card';
import DaisyMascot from './DaisyMascot';

interface AffordModalProps {
  onClose: () => void;
}

const resultData = {
  yes: {
    mood: 'excited' as const,
    title: 'Yes, go for it! 🎉',
    subtitle: 'You can comfortably afford this right now.',
    tips: ["You have ₹640 left in today's budget", "This won't affect your monthly savings", 'Great decision energy! 🌸'],
    bg: '#D8F3DC', color: '#1B4332',
  },
  caution: {
    mood: 'thinking' as const,
    title: 'Think it over... 🤔',
    subtitle: "You can afford it, but it'll dip into savings.",
    tips: ["It's 22% of this week's remaining budget", "You'll still hit your Goa Trip goal", 'Maybe skip 1 café visit to offset? ☕'],
    bg: '#FFF2A8', color: '#6B5010',
  },
  no: {
    mood: 'happy' as const,
    title: 'Better to wait! 💕',
    subtitle: 'This would stretch your budget too thin.',
    tips: ['Save ₹150/day for 10 days to afford it safely', 'Skip 4 Uber rides = ₹520 saved!', 'Your future self will thank you 🌸'],
    bg: '#FFD9E8', color: '#7B2040',
  },
};

export default function AffordModal({ onClose }: AffordModalProps) {
  const [itemName, setItemName] = useState('');
  const [amount, setAmount] = useState('');
  const [result, setResult] = useState<null | 'yes' | 'caution' | 'no'>(null);
  const [loading, setLoading] = useState(false);

  const check = () => {
    if (!amount) return;
    setLoading(true);
    setResult(null);
    setTimeout(() => {
      const amt = Number(amount);
      setResult(amt < 500 ? 'yes' : amt < 1500 ? 'caution' : 'no');
      setLoading(false);
    }, 1200);
  };

  return (
    <Sheet onClose={onClose} title="Can I Afford This? 🛍">
      <div className="space-y-5">
        <div className="text-center py-2">
          <DaisyMascot size={80} mood={result ? resultData[result].mood : loading ? 'thinking' : 'happy'} className="mx-auto" />
          <p className="text-sm text-[#906080] mt-3 font-semibold">
            {loading ? 'Daisy is thinking... 💭' : result ? resultData[result].subtitle : 'Tell Daisy what you want to buy!'}
          </p>
        </div>

        <div className="space-y-3">
          <div>
            <label className="text-xs font-bold text-[#A060A0] mb-1.5 block uppercase tracking-wide">Item Name</label>
            <input
              value={itemName} onChange={(e) => setItemName(e.target.value)}
              placeholder="e.g. Pink Dress, AirPods, Concert ticket..."
              className="w-full rounded-2xl border-2 border-[#F0D8E8] bg-white px-4 py-3 text-sm text-[#7B3F6E] outline-none focus:border-[#F8A8C8] transition-all"
            />
          </div>
          <div>
            <label className="text-xs font-bold text-[#A060A0] mb-1.5 block uppercase tracking-wide">Price (₹)</label>
            <input
              type="number" value={amount} onChange={(e) => { setAmount(e.target.value); setResult(null); }} placeholder="0"
              className="w-full rounded-2xl border-2 border-[#F0D8E8] bg-white px-4 py-3 text-lg font-bold text-[#7B3F6E] outline-none focus:border-[#F8A8C8] transition-all"
            />
          </div>
        </div>

        <button
          onClick={check} disabled={!amount || loading}
          className="w-full py-4 rounded-2xl font-bold text-white text-base transition-all active:scale-[0.98] disabled:opacity-50"
          style={{ background: 'linear-gradient(135deg, #F8A8C8, #C870A8)' }}
        >
          {loading ? 'Analysing... 🌼' : 'Ask Daisy! 🌸'}
        </button>

        {result && (
          <div className="animate-pop-in space-y-3">
            <div className="rounded-2xl p-4" style={{ background: resultData[result].bg }}>
              <p className="font-bold text-lg" style={{ color: resultData[result].color, fontFamily: 'Fredoka, sans-serif' }}>{resultData[result].title}</p>
              {itemName && <p className="text-sm font-semibold mt-1" style={{ color: resultData[result].color }}>"{itemName}" for ₹{Number(amount).toLocaleString('en-IN')}</p>}
            </div>
            <Card style={{ background: 'white' }}>
              <p className="text-xs font-bold text-[#A060A0] uppercase tracking-wider mb-2.5">Daisy's Analysis</p>
              <div className="space-y-2">
                {resultData[result].tips.map((tip, i) => (
                  <div key={i} className="flex items-start gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#F8A8C8] flex-shrink-0 mt-1.5" />
                    <p className="text-xs text-[#7B3F6E] font-semibold leading-relaxed">{tip}</p>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        )}
      </div>
    </Sheet>
  );
}
