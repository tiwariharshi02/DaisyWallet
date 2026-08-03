export type NotificationType =
  | 'budget_alert'
  | 'goal_reminder'
  | 'monthly_report_ready'
  | 'achievement'
  | 'overspending_alert'
  | 'daisy_tip';

export interface Notification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  emoji: string;
  isRead: boolean;
  readAt: string | null;
  createdAt: string;
}

export interface NotificationPreferences {
  budgetAlerts: boolean;
  goalReminders: boolean;
  monthlyReports: boolean;
  achievements: boolean;
  overspendingAlerts: boolean;
}
