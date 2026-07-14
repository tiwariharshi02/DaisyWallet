interface DaisyMascotProps {
  size?: number;
  className?: string;
  mood?: 'happy' | 'thinking' | 'excited';
}

export default function DaisyMascot({ size = 80, className = '', mood = 'happy' }: DaisyMascotProps) {
  const petalColors = ['#FFB8D4', '#FFCFE0', '#FFB8D4', '#FFCFE0', '#FFB8D4', '#FFCFE0', '#FFB8D4', '#FFCFE0'];
  const mouthPath =
    mood === 'excited'
      ? 'M 33 46 Q 40 53 47 46'
      : mood === 'thinking'
      ? 'M 35 46 Q 40 48 45 46'
      : 'M 33 46 Q 40 51 47 46';

  return (
    <svg width={size} height={size} viewBox="0 0 80 80" className={className} style={{ overflow: 'visible' }}>
      {petalColors.map((color, i) => (
        <ellipse
          key={i}
          cx="40" cy="16" rx="5.5" ry="11"
          fill={color}
          transform={`rotate(${i * 45}, 40, 40)`}
          opacity="0.92"
        />
      ))}
      <ellipse cx="18" cy="50" rx="7" ry="4" fill="#7FCC88" transform="rotate(-30, 18, 50)" opacity="0.8" />
      <ellipse cx="62" cy="50" rx="7" ry="4" fill="#7FCC88" transform="rotate(30, 62, 50)" opacity="0.8" />
      <circle cx="40" cy="40" r="17" fill="#FFE44D" />
      <circle cx="40" cy="40" r="17" fill="url(#daisyGrad)" />
      <defs>
        <radialGradient id="daisyGrad" cx="40%" cy="35%" r="60%">
          <stop offset="0%" stopColor="#FFF176" />
          <stop offset="100%" stopColor="#FFCA28" />
        </radialGradient>
      </defs>
      <circle cx="35" cy="37" r="2.5" fill="#5C3A1A" />
      <circle cx="35.8" cy="36.2" r="0.9" fill="white" />
      <circle cx="45" cy="37" r="2.5" fill="#5C3A1A" />
      <circle cx="45.8" cy="36.2" r="0.9" fill="white" />
      <circle cx="30" cy="43" r="4.5" fill="#FFB8C8" opacity="0.45" />
      <circle cx="50" cy="43" r="4.5" fill="#FFB8C8" opacity="0.45" />
      <path d={mouthPath} stroke="#5C3A1A" strokeWidth="1.8" fill="none" strokeLinecap="round" />
      {mood === 'thinking' && <circle cx="52" cy="30" r="3" fill="#EADCF8" />}
      {mood === 'excited' && (
        <>
          <text x="56" y="22" fontSize="10" fill="#FFB8D4">✦</text>
          <text x="12" y="28" fontSize="8" fill="#CFEFFF">✦</text>
        </>
      )}
    </svg>
  );
}
