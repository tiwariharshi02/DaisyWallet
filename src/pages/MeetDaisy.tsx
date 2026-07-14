import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import DaisyMascot from '../components/DaisyMascot';

const slides = [
  {
    mood: 'excited' as const,
    title: "Hey! I'm Daisy! 🌼",
    body: "Your personal finance bestie! I'll help you track spending, grow savings, and reach your goals — without the stress!",
    bg: 'linear-gradient(160deg, #FDE8F2 0%, #F8E0FF 100%)',
  },
  {
    mood: 'happy' as const,
    title: 'Track Every Rupee ✨',
    body: "Log expenses in seconds, see where your money goes, and get smart budget alerts before you overspend.",
    bg: 'linear-gradient(160deg, #E8F4FF 0%, #EEF8E8 100%)',
  },
  {
    mood: 'thinking' as const,
    title: "I'll Give Smart Tips 💡",
    body: "I analyse your patterns and give personalised daily tips to help you save more and stress less about money!",
    bg: 'linear-gradient(160deg, #FFF8E8 0%, #FFE8F4 100%)',
  },
];

export default function MeetDaisy() {
  const navigate = useNavigate();
  const [slide, setSlide] = useState(0);
  const current = slides[slide];

  return (
    <div className="flex-1 flex flex-col items-center justify-between px-6 py-8" style={{ background: current.bg, transition: 'background 0.5s ease' }}>
      <div className="flex-1 flex flex-col items-center justify-center gap-6 text-center max-w-xs">
        <div className="animate-float">
          <DaisyMascot size={140} mood={current.mood} />
        </div>
        <div>
          <h2 className="text-3xl font-bold text-[#7B3F6E]" style={{ fontFamily: 'Fredoka, sans-serif' }}>{current.title}</h2>
          <p className="text-[#906080] mt-3 text-base leading-relaxed font-semibold">{current.body}</p>
        </div>
      </div>

      <div className="w-full space-y-4">
        <div className="flex gap-2 justify-center">
          {slides.map((_, i) => (
            <button
              key={i} onClick={() => setSlide(i)}
              className="rounded-full transition-all"
              style={{ width: i === slide ? 24 : 8, height: 8, background: i === slide ? '#F8A8C8' : '#F0D8E8' }}
            />
          ))}
        </div>

        {slide < slides.length - 1 ? (
          <button
            onClick={() => setSlide((s) => s + 1)}
            className="w-full py-4 rounded-2xl font-bold text-white text-base transition-all active:scale-[0.98]"
            style={{ background: 'linear-gradient(135deg, #F8A8C8, #C870A8)' }}
          >
            Next →
          </button>
        ) : (
          <button
            onClick={() => navigate('/budget-setup')}
            className="w-full py-4 rounded-2xl font-bold text-white text-base transition-all active:scale-[0.98]"
            style={{ background: 'linear-gradient(135deg, #F8A8C8, #C870A8)' }}
          >
            Let's Set Up My Budget! 🌸
          </button>
        )}
      </div>
    </div>
  );
}
