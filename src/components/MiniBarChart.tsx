interface MiniBarChartProps {
  data: { label: string; value: number }[];
  color: string;
}

export default function MiniBarChart({ data, color }: MiniBarChartProps) {
  const max = Math.max(...data.map((d) => d.value));
  return (
    <div className="flex items-end gap-2 h-20">
      {data.map((d, i) => (
        <div key={i} className="flex-1 flex flex-col items-center gap-1">
          <div
            className="w-full rounded-t-xl transition-all duration-700"
            style={{ height: `${(d.value / max) * 64}px`, background: `linear-gradient(180deg, ${color}, ${color}99)` }}
          />
          <span className="text-[10px] text-[#A080B0] font-semibold">{d.label}</span>
        </div>
      ))}
    </div>
  );
}
