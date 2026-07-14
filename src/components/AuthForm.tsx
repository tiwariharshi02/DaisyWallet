import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import DaisyMascot from './DaisyMascot';

interface AuthFormProps {
  mode: 'login' | 'signup';
}

export default function AuthForm({ mode }: AuthFormProps) {
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('harshi@student.edu');
  const [password, setPassword] = useState('');

  return (
    <div className="flex-1 flex flex-col overflow-y-auto no-scrollbar">
      {/* Header */}
      <div className="px-6 pt-10 pb-6 text-center" style={{ background: 'linear-gradient(160deg, #FDE8F2, #F0E0FF)' }}>
        <DaisyMascot size={64} mood="happy" />
        <h1 className="text-3xl font-bold text-[#7B3F6E] mt-3" style={{ fontFamily: 'Fredoka, sans-serif' }}>DaisyWallet</h1>
        <p className="text-sm text-[#B080A0] mt-1 font-semibold">Your cozy money bestie 💕</p>
      </div>

      <div className="flex-1 px-6 py-6 space-y-4">
        {/* Tab switcher */}
        <div className="flex rounded-2xl p-1 gap-1" style={{ background: '#F0E8F8' }}>
          {(['signup', 'login'] as const).map((m) => (
            <button
              key={m}
              onClick={() => navigate(m === 'signup' ? '/signup' : '/login')}
              className="flex-1 py-2.5 rounded-xl text-sm font-bold transition-all"
              style={{
                background: mode === m ? 'white' : 'transparent',
                color: mode === m ? '#7B3F6E' : '#A080B0',
                boxShadow: mode === m ? '0 2px 8px rgba(140,60,140,0.12)' : 'none',
              }}
            >
              {m === 'signup' ? 'Sign Up' : 'Log In'}
            </button>
          ))}
        </div>

        {mode === 'signup' && (
          <div>
            <label className="text-xs font-bold text-[#A060A0] mb-1.5 block uppercase tracking-wide">Full Name</label>
            <input
              value={name} onChange={(e) => setName(e.target.value)} placeholder="Harshi Sharma"
              className="w-full rounded-2xl border-2 border-[#F0D8E8] bg-white px-4 py-3 text-sm text-[#7B3F6E] outline-none focus:border-[#F8A8C8] transition-all"
            />
          </div>
        )}

        <div>
          <label className="text-xs font-bold text-[#A060A0] mb-1.5 block uppercase tracking-wide">Email</label>
          <input
            value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@college.edu" type="email"
            className="w-full rounded-2xl border-2 border-[#F0D8E8] bg-white px-4 py-3 text-sm text-[#7B3F6E] outline-none focus:border-[#F8A8C8] transition-all"
          />
        </div>

        <div>
          <label className="text-xs font-bold text-[#A060A0] mb-1.5 block uppercase tracking-wide">Password</label>
          <input
            value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" type="password"
            className="w-full rounded-2xl border-2 border-[#F0D8E8] bg-white px-4 py-3 text-sm text-[#7B3F6E] outline-none focus:border-[#F8A8C8] transition-all"
          />
        </div>

        <button
          onClick={() => navigate('/meet-daisy')}
          className="w-full py-4 rounded-2xl font-bold text-white text-base mt-2 transition-all active:scale-[0.98] hover:shadow-lg"
          style={{ background: 'linear-gradient(135deg, #F8A8C8, #C870A8)' }}
        >
          {mode === 'signup' ? "Let's Go! 🌸" : 'Welcome Back! 💕'}
        </button>

        <div className="flex items-center gap-3">
          <div className="flex-1 h-px bg-[#F0D8E8]" />
          <span className="text-xs text-[#C0A0C0] font-semibold">or</span>
          <div className="flex-1 h-px bg-[#F0D8E8]" />
        </div>

        <button className="w-full py-3.5 rounded-2xl font-semibold text-sm text-[#7B3F6E] border-2 border-[#F0D8E8] bg-white flex items-center justify-center gap-2 hover:bg-[#FFF8FC] transition-all">
          <span className="text-base">G</span> Continue with Google
        </button>
      </div>
    </div>
  );
}
