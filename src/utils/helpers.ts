export function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return '🌸 Good Morning';
  if (hour < 17) return '☀️ Hey there';
  return '🌙 Good Evening';
}

export function percentOf(value: number, max: number): number {
  if (max <= 0) return 0;
  return Math.round((value / max) * 100);
}

export function clampPct(value: number, max: number): number {
  return Math.min((value / max) * 100, 100);
}
