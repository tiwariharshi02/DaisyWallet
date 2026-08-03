import { z } from 'zod';

export const updateNotificationPreferencesSchema = z.object({
  budgetAlerts: z.boolean({ invalid_type_error: 'budgetAlerts must be a boolean' }),
  goalReminders: z.boolean({ invalid_type_error: 'goalReminders must be a boolean' }),
  monthlyReports: z.boolean({ invalid_type_error: 'monthlyReports must be a boolean' }),
  achievements: z.boolean({ invalid_type_error: 'achievements must be a boolean' }),
  overspendingAlerts: z.boolean({ invalid_type_error: 'overspendingAlerts must be a boolean' }),
});

export type UpdateNotificationPreferencesInput = z.infer<typeof updateNotificationPreferencesSchema>;
