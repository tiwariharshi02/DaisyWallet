import { z } from 'zod';

export const updateProfileSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, 'Name must be at least 2 characters')
    .max(100, 'Name must be at most 100 characters')
    .optional(),
  avatarUrl: z
    .string()
    .trim()
    .url('Avatar URL must be a valid URL')
    .nullable()
    .or(z.literal(''))
    .transform((val) => (val === '' ? null : val))
    .optional(),
  currency: z
    .string()
    .trim()
    .length(3, 'Currency must be a 3-letter ISO code')
    .transform((val) => val.toUpperCase())
    .optional(),
  monthlyBudget: z
    .number({ invalid_type_error: 'Monthly budget must be a number' })
    .nonnegative('Monthly budget must be a non-negative number')
    .optional(),
  theme: z
    .enum(['default', 'blossom', 'lavender', 'mint', 'sunset'], {
      errorMap: () => ({ message: 'Theme must be one of: default, blossom, lavender, mint, sunset' }),
    })
    .optional(),
  onboardingCompletedAt: z
    .string()
    .datetime({ message: 'onboardingCompletedAt must be a valid ISO date timestamp' })
    .nullable()
    .optional(),
  notificationPreferences: z
    .object({
      budgetAlerts: z.boolean({ invalid_type_error: 'budgetAlerts must be a boolean' }),
      goalReminders: z.boolean({ invalid_type_error: 'goalReminders must be a boolean' }),
      monthlyReports: z.boolean({ invalid_type_error: 'monthlyReports must be a boolean' }),
      achievements: z.boolean({ invalid_type_error: 'achievements must be a boolean' }),
      overspendingAlerts: z.boolean({ invalid_type_error: 'overspendingAlerts must be a boolean' }),
    })
    .optional(),
});

export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
