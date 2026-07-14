import type { ReactNode, CSSProperties } from 'react';

interface CardProps {
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
  onClick?: () => void;
}

export default function Card({ children, className = '', style = {}, onClick }: CardProps) {
  return (
    <div
      className={`rounded-3xl p-4 ${onClick ? 'cursor-pointer active:scale-[0.98] transition-transform' : ''} ${className}`}
      style={{ boxShadow: '0 2px 20px rgba(160,80,160,0.07), 0 1px 4px rgba(160,80,160,0.04)', ...style }}
      onClick={onClick}
    >
      {children}
    </div>
  );
}
