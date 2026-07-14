import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import DaisyMascot from '../components/DaisyMascot';

export default function Splash() {
  const navigate = useNavigate();

  useEffect(() => {
    const t = setTimeout(() => navigate('/login'), 2600);
    return () => clearTimeout(t);
  }, [navigate]);

  return (
    <div className="flex-1 flex flex-col items-center justify-center gap-6" style={{ background: 'linear-gradient(160deg, #FDE8F2 0%, #F0E0FF 50%, #E0EEFF 100%)' }}>
      <div className="animate-float">
        <DaisyMascot size={120} mood="excited" />
      </div>
      <div className="text-center">
        <h1 className="text-5xl font-bold text-[#7B3F6E]" style={{ fontFamily: 'Fredoka, sans-serif' }}>DaisyWallet</h1>
        <p className="text-[#B080A0] mt-2 font-semibold text-sm">Your cozy money bestie 💕</p>
      </div>
      <div className="flex gap-1.5 mt-4">
        {[0, 1, 2].map((i) => (
          <div key={i} className="w-1.5 h-1.5 rounded-full bg-[#F8C8DC] animate-bounce" style={{ animationDelay: `${i * 0.2}s` }} />
        ))}
      </div>
    </div>
  );
}
