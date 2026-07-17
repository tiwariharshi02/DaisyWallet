export interface NotificationPreferences {
  budgetAlerts: boolean;
  goalReminders: boolean;
  monthlyReports: boolean;
  achievements: boolean;
  overspendingAlerts: boolean;
}

export interface UserProfile {
  id: string;
  fullName: string;
  email: string;
  avatarUrl: string | null;
  currency: string;
  monthlyBudget: number;
  theme: string;
  onboardingCompletedAt: string | null;
  notificationPreferences: NotificationPreferences;
  createdAt: string;
  updatedAt: string;
}
