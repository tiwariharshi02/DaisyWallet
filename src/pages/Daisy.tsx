import { useRef, useState } from 'react';
import DaisyMascot from '../components/DaisyMascot';
import Card from '../components/Card';
import { AI_CHAT_RESPONSES } from '../data/dummyData';

export default function Daisy() {
  const [messages, setMessages] = useState<{ from: 'user' | 'daisy'; text: string }[]>([
    { from: 'daisy', text: "🌼 Hey Harshi! I'm Daisy, your financial bestie! Ask me anything about your money, goals, or spending. I'm here to help! 💕" },
  ]);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const chatRef = useRef<HTMLDivElement>(null);

  const sendMessage = () => {
    if (!input.trim()) return;
    const userMsg = input.trim();
    setMessages((prev) => [...prev, { from: 'user', text: userMsg }]);
    setInput('');
    setTyping(true);

    const lower = userMsg.toLowerCase();
    let response = AI_CHAT_RESPONSES.default;
    if (lower.includes('food')) response = AI_CHAT_RESPONSES.food;
    else if (lower.includes('shopping')) response = AI_CHAT_RESPONSES.shopping;
    else if (lower.includes('budget') || lower.includes('today')) response = AI_CHAT_RESPONSES.budget;
    else if (lower.includes('saving')) response = AI_CHAT_RESPONSES.savings;
    else if (lower.includes('afford') || lower.includes('dress')) response = AI_CHAT_RESPONSES.afford;

    setTimeout(() => {
      setTyping(false);
      setMessages((prev) => [...prev, { from: 'daisy', text: response }]);
      setTimeout(() => chatRef.current?.scrollTo({ top: chatRef.current.scrollHeight, behavior: 'smooth' }), 100);
    }, 1100);
  };

  const suggestions = [
    'How much did I spend on food?',
    'Can I afford a ₹1,500 dress?',
    "What's my budget today?",
    'How much have I saved?',
  ];

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center gap-3 mb-4 pt-1">
        <div className="animate-float flex-shrink-0">
          <DaisyMascot size={52} mood="happy" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-[#6A2E60]" style={{ fontFamily: 'Fredoka, sans-serif' }}>Daisy AI 🌼</h1>
          <div className="flex items-center gap-1.5 mt-0.5">
            <div className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
            <p className="text-xs text-[#B080A0] font-semibold">Online · Always here for you 💕</p>
          </div>
        </div>
      </div>

      {/* Personality card */}
      <Card className="mb-3" style={{ background: 'linear-gradient(135deg, #FDE8F2, #F0E0FF)' }}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="text-2xl">🌸</span>
            <div>
              <p className="font-bold text-[#7B3F6E]" style={{ fontFamily: 'Fredoka, sans-serif' }}>Smart Saver</p>
              <p className="text-xs text-[#A06080]">This month's financial personality</p>
            </div>
          </div>
          <div className="flex">
            {'⭐⭐⭐⭐'.split('').map((s, i) => <span key={i} className="text-base">{s}</span>)}
            <span className="text-base opacity-30">⭐</span>
          </div>
        </div>
      </Card>

      {/* Insights */}
      <Card className="mb-3" style={{ background: 'white' }}>
        <p className="text-[10px] font-bold text-[#A060A0] uppercase tracking-wider mb-2.5">Quick Insights</p>
        <div className="space-y-1.5">
          {[
            { text: '🍕 35% of budget spent on food this month.', color: '#FFD9E8' },
            { text: '🎉 You stayed within weekly budget — great job!', color: '#D8F3DC' },
            { text: '⚠️ Entertainment at 90% — slow down a little!', color: '#FFF2A8' },
          ].map((item, i) => (
            <div key={i} className="px-3 py-2 rounded-xl text-xs font-semibold text-[#6A2E60]" style={{ background: item.color + 'AA' }}>
              {item.text}
            </div>
          ))}
        </div>
      </Card>

      {/* Suggestion chips */}
      <div className="flex flex-wrap gap-1.5 mb-3">
        {suggestions.map((s) => (
          <button
            key={s} onClick={() => setInput(s)}
            className="rounded-full bg-white border border-[#F0D8E8] px-3 py-1.5 text-[11px] font-bold text-[#A06080] hover:bg-[#FFF0F7] transition-colors"
          >
            {s}
          </button>
        ))}
      </div>

      {/* Chat */}
      <div ref={chatRef} className="flex-1 overflow-y-auto space-y-2.5 mb-3 max-h-56 pr-1 no-scrollbar">
        {messages.map((msg, i) => (
          <div key={i} className={`flex ${msg.from === 'user' ? 'justify-end' : 'justify-start'} items-end gap-2`}>
            {msg.from === 'daisy' && <DaisyMascot size={26} mood="happy" className="flex-shrink-0 mb-0.5" />}
            <div
              className="max-w-[76%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed animate-pop-in"
              style={{
                background: msg.from === 'daisy' ? 'white' : 'linear-gradient(135deg, #F0A8C8, #C870A8)',
                color: msg.from === 'daisy' ? '#6A2E60' : 'white',
                borderRadius: msg.from === 'daisy' ? '4px 18px 18px 18px' : '18px 4px 18px 18px',
                boxShadow: '0 2px 8px rgba(160,80,160,0.1)',
              }}
            >
              {msg.text}
            </div>
          </div>
        ))}
        {typing && (
          <div className="flex items-end gap-2">
            <DaisyMascot size={26} mood="thinking" className="flex-shrink-0 mb-0.5" />
            <div className="rounded-2xl px-4 py-3 bg-white" style={{ borderRadius: '4px 18px 18px 18px' }}>
              <div className="flex gap-1">
                {[0, 1, 2].map((i) => (
                  <div key={i} className="w-2 h-2 rounded-full bg-[#F8A8C8] animate-bounce" style={{ animationDelay: `${i * 0.15}s` }} />
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Input */}
      <div className="flex gap-2">
        <input
          value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
          placeholder="Ask Daisy anything... 💕"
          className="flex-1 rounded-full border-2 border-[#F0D8E8] bg-white px-4 py-2.5 text-sm text-[#6A2E60] outline-none focus:border-[#F8A8C8] transition-all"
        />
        <button
          onClick={sendMessage}
          className="w-11 h-11 rounded-full flex items-center justify-center text-lg transition-all active:scale-90 hover:shadow-md flex-shrink-0"
          style={{ background: 'linear-gradient(135deg, #F8A8C8, #C870A8)' }}
        >
          🌸
        </button>
      </div>
    </div>
  );
}
