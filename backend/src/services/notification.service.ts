import { supabaseAdmin } from '../config/supabase.js';
import type { Notification, NotificationPreferences } from '../types/notification.js';
import { AppError } from '../utils/AppError.js';

/**
 * Fetch all active notifications for the user along with the count of unread items.
 */
export async function getNotifications(userId: string): Promise<{ notifications: Notification[]; unreadCount: number }> {
  const { data, error } = await supabaseAdmin
    .from('notifications')
    .select('*')
    .eq('user_id', userId)
    .is('deleted_at', null)
    .order('created_at', { ascending: false });

  if (error) {
    throw new AppError('Failed to retrieve notifications', 500, {
      code: 'NOTIFICATIONS_FETCH_FAILED',
      details: error.message
    });
  }

  const notifications: Notification[] = (data || []).map((row) => ({
    id: row.id,
    type: row.type,
    title: row.title,
    message: row.message,
    emoji: row.emoji,
    isRead: row.is_read,
    readAt: row.read_at,
    createdAt: row.created_at
  }));

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  return {
    notifications,
    unreadCount
  };
}

/**
 * Update the user's notification preference flags inside the profiles table.
 */
export async function updateNotificationPreferences(
  userId: string,
  preferences: NotificationPreferences
): Promise<NotificationPreferences> {
  const { data, error } = await supabaseAdmin
    .from('profiles')
    .update({
      notification_preferences: {
        budgetAlerts: preferences.budgetAlerts,
        goalReminders: preferences.goalReminders,
        monthlyReports: preferences.monthlyReports,
        achievements: preferences.achievements,
        overspendingAlerts: preferences.overspendingAlerts
      },
      updated_at: new Date().toISOString()
    })
    .eq('id', userId)
    .select('notification_preferences')
    .single();

  if (error || !data) {
    throw new AppError('Failed to update notification preferences', 500, {
      code: 'PREFERENCES_UPDATE_FAILED',
      details: error?.message
    });
  }

  const result = data.notification_preferences as any;

  return {
    budgetAlerts: !!result?.budgetAlerts,
    goalReminders: !!result?.goalReminders,
    monthlyReports: !!result?.monthlyReports,
    achievements: !!result?.achievements,
    overspendingAlerts: !!result?.overspendingAlerts
  };
}
