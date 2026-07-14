import type { ReactNode } from 'react';

interface SheetProps {
  children: ReactNode;
  onClose: () => void;
  title: string;
}

export default function Sheet({ children, onClose, title }: SheetProps) {
  return (
    <div className="fixed inset-0 z-50 flex flex-col" style={{ background: 'rgba(80,30,80,0.3)', backdropFilter: 'blur(6px)' }}>
      <div className="flex-1" onClick={onClose} />
      <div className="w-full max-w-sm mx-auto animate-sheet-up rounded-t-[2.5rem] flex flex-col overflow-hidden" style={{ background: '#FFFCFE', maxHeight: '90dvh' }}>
        <div className="flex items-center justify-between px-6 pt-5 pb-3 flex-shrink-0">
          <h2 className="text-xl font-bold text-[#7B3F6E]" style={{ fontFamily: 'Fredoka, sans-serif' }}>{title}</h2>
          <button onClick={onClose} className="w-8 h-8 rounded-full bg-[#F0E8F8] flex items-center justify-center text-[#A080C0] hover:bg-[#E8D8F0] transition-colors text-lg font-bold">×</button>
        </div>
        <div className="overflow-y-auto px-6 pb-8 flex-1 no-scrollbar">
          {children}
        </div>
      </div>
    </div>
  );
}
