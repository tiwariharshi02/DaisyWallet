import { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import BottomNav from './BottomNav';
import AddExpenseModal from './AddExpenseModal';
import { useAppData } from '../context/useAppData';

const MAIN_TAB_ROUTES = ['/dashboard', '/expenses', '/goals', '/daisy', '/profile'];

export default function AppShell() {
  const location = useLocation();
  const { addExpense } = useAppData();
  const [showAddExpense, setShowAddExpense] = useState(false);

  const isMainTab = MAIN_TAB_ROUTES.includes(location.pathname);
  const isOnboarding = !isMainTab;

  return (
    <div className="min-h-screen flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #F5E8F8 0%, #E8EEFF 50%, #EEF8E8 100%)' }}>
      <div
        className="relative w-full max-w-sm flex flex-col overflow-hidden"
        style={{
          height: '100dvh',
          maxHeight: '860px',
          background: isOnboarding ? 'transparent' : '#FDFAF8',
          boxShadow: '0 12px 64px rgba(140,60,160,0.2), 0 2px 16px rgba(140,60,160,0.08)',
        }}
      >
        {/* Status bar */}
        <div
          className="flex justify-between items-center px-5 pt-3 pb-1 flex-shrink-0 z-10"
          style={{
            background: isOnboarding ? 'transparent' : '#FDFAF8',
            position: isOnboarding ? 'absolute' : 'relative',
            top: 0, left: 0, right: 0,
          }}
        >
          <span className="text-xs font-bold text-[#C49BB8]">9:41</span>
          <div className="flex gap-1 items-center">
            <span className="text-[10px] text-[#C49BB8] font-bold">●●●● WiFi 🔋</span>
          </div>
        </div>

        {isMainTab ? (
          <>
            <div className="flex-1 overflow-y-auto px-4 py-2 pt-0 no-scrollbar">
              <Outlet />
              <div className="h-4" />
            </div>
            <div className="flex-shrink-0">
              <BottomNav onCenter={() => setShowAddExpense(true)} />
              <div style={{ height: 'env(safe-area-inset-bottom, 6px)', background: 'white' }} />
            </div>
          </>
        ) : (
          <div className="flex flex-col flex-1 overflow-hidden pt-8">
            <Outlet />
          </div>
        )}
      </div>

      {showAddExpense && (
        <AddExpenseModal onClose={() => setShowAddExpense(false)} onAdd={addExpense} />
      )}
    </div>
  );
}
