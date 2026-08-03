export type AchievementStatus = 'Locked' | 'Unlocked';

export interface Achievement {
  name: string;
  description: string;
  unlockDate: string | null; // ISO Date or Date String
  badge: string; // emoji
  status: AchievementStatus;
}
