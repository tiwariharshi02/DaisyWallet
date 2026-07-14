interface ProgressBarProps {
  value: number;
  max: number;
  color: string;
  height?: string;
}

export default function ProgressBar({ value, max, color, height = 'h-2.5' }: ProgressBarProps) {
  const pct = Math.min((value / max) * 100, 100);
  const isNear = pct > 80;
  return (
    <div className={`w-full ${height} rounded-full bg-black/5 overflow-hidden`}>
      <div
        className="h-full rounded-full transition-all duration-700"
        style={{
          width: `${pct}%`,
          background: isNear
            ? 'linear-gradient(90deg, #FFBE98, #FF9B72)'
            : `linear-gradient(90deg, ${color}, ${color}bb)`,
        }}
      />
    </div>
  );
}
