import { useLocation, useNavigate } from 'react-router-dom';

type Tab = 'home' | 'expenses' | 'goals' | 'daisy' | 'profile';

const TAB_ROUTES: Record<Tab, string> = {
  home: '/dashboard',
  expenses: '/expenses',
  goals: '/goals',
  daisy: '/daisy',
  profile: '/profile',
};

const tabs: { id: Tab; emoji: string; label: string }[] = [
  { id: 'home', emoji: '🏠', label: 'Home' },
  { id: 'expenses', emoji: '💸', label: 'Expenses' },
  { id: 'goals', emoji: '🎯', label: 'Goals' },
  { id: 'daisy', emoji: '🌼', label: 'Daisy' },
  { id: 'profile', emoji: '👤', label: 'Profile' },
];

interface BottomNavProps {
  onCenter: () => void;
}

export default function BottomNav({ onCenter }: BottomNavProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const active = (Object.keys(TAB_ROUTES) as Tab[]).find((t) => TAB_ROUTES[t] === location.pathname) ?? 'home';

  const renderTab = (t: (typeof tabs)[number]) => (
    <button key={t.id} onClick={() => navigate(TAB_ROUTES[t.id])} className="flex-1 flex flex-col items-center gap-0.5 py-1 relative">
      {active === t.id && (
        <span className="absolute -top-2 left-1/2 -translate-x-1/2 w-8 h-1 rounded-full" style={{ background: 'linear-gradient(90deg, #F8A8C8, #D870A8)' }} />
      )}
      <span className={`text-xl transition-all ${active === t.id ? 'scale-115' : 'opacity-50'}`}>{t.emoji}</span>
      <span className="text-[10px] font-bold transition-colors" style={{ color: active === t.id ? '#D060A0' : '#C0A0C0' }}>{t.label}</span>
    </button>
  );

  return (
    <div className="flex items-center px-2 pt-2 pb-1 relative" style={{ background: 'white', borderTop: '1px solid #F5E8F5' }}>
      {tabs.slice(0, 2).map(renderTab)}

      <button
        onClick={onCenter}
        className="flex-shrink-0 w-14 h-14 -mt-5 rounded-full flex items-center justify-center text-2xl shadow-lg transition-all active:scale-90 hover:shadow-xl hover:scale-105"
        style={{ background: 'linear-gradient(135deg, #F8A8C8, #C870A8)', boxShadow: '0 4px 20px rgba(200,80,160,0.4)' }}
      >
        ＋
      </button>

      {tabs.slice(2).map(renderTab)}
    </div>
  );
}
