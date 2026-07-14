import type { ReactNode } from 'react';

interface PillButtonProps {
  children: ReactNode;
  onClick?: () => void;
  variant?: 'primary' | 'ghost' | 'soft' | 'danger';
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
}

export default function PillButton({
  children,
  onClick,
  variant = 'primary',
  className = '',
  size = 'md',
  disabled = false,
}: PillButtonProps) {
  const sizeClass = size === 'sm' ? 'px-3.5 py-1.5 text-xs' : size === 'lg' ? 'px-7 py-3.5 text-base' : 'px-5 py-2.5 text-sm';
  const base = `rounded-full font-bold transition-all duration-200 cursor-pointer select-none active:scale-95 inline-flex items-center gap-1.5 disabled:opacity-50 ${sizeClass}`;
  const variants = {
    primary: 'text-white hover:shadow-lg hover:scale-[1.02]',
    ghost: 'border-2 border-[#F8C8DC] text-[#A06080] hover:bg-[#FFF0F7]',
    soft: 'bg-white/80 text-[#8B5E7E] hover:bg-white shadow-sm',
    danger: 'bg-[#FFE0E0] text-[#C04060] hover:bg-[#FFD0D0]',
  };
  const primaryGrad = variant === 'primary' ? { background: 'linear-gradient(135deg, #F8A8C8, #D870A8)' } : {};
  return (
    <button className={`${base} ${variants[variant]} ${className}`} style={primaryGrad} onClick={onClick} disabled={disabled}>
      {children}
    </button>
  );
}
