import { supabaseAdmin } from '../config/supabase.js';
import type { UserProfile } from '../types/profile.js';
import type { UpdateProfileInput } from '../validators/profile.validator.js';
import { AppError } from '../utils/AppError.js';

interface DbProfileRow {
  id: string;
  full_name: string;
  email: string;
  avatar_url: string | null;
  currency: string;
  monthly_budget: number | string;
  theme: string;
  onboarding_completed_at: string | null;
  notification_preferences: any;
  created_at: string;
  updated_at: string;
}

function mapDbRowToProfile(row: DbProfileRow): UserProfile {
  return {
    id: row.id,
    fullName: row.full_name,
    email: row.email,
    avatarUrl: row.avatar_url,
    currency: row.currency,
    monthlyBudget: Number(row.monthly_budget),
    theme: row.theme,
    onboardingCompletedAt: row.onboarding_completed_at,
    notificationPreferences: {
      budgetAlerts: Boolean(row.notification_preferences?.budgetAlerts),
      goalReminders: Boolean(row.notification_preferences?.goalReminders),
      monthlyReports: Boolean(row.notification_preferences?.monthlyReports),
      achievements: Boolean(row.notification_preferences?.achievements),
      overspendingAlerts: Boolean(row.notification_preferences?.overspendingAlerts),
    },
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

/**
 * Fetch profile of a user by their UUID.
 */
export async function getProfile(userId: string): Promise<UserProfile> {
  const { data, error } = await supabaseAdmin
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .single();

  if (error || !data) {
    throw new AppError('Profile not found', 404, { code: 'PROFILE_NOT_FOUND', details: error?.message });
  }

  return mapDbRowToProfile(data as DbProfileRow);
}

/**
 * Update the profile columns in database and fetch the updated row.
 */
export async function updateProfile(userId: string, input: UpdateProfileInput): Promise<UserProfile> {
  const dbData: Record<string, any> = {};

  if (input.fullName !== undefined) dbData.full_name = input.fullName;
  if (input.avatarUrl !== undefined) dbData.avatar_url = input.avatarUrl;
  if (input.currency !== undefined) dbData.currency = input.currency;
  if (input.monthlyBudget !== undefined) dbData.monthly_budget = input.monthlyBudget;
  if (input.theme !== undefined) dbData.theme = input.theme;
  if (input.onboardingCompletedAt !== undefined) dbData.onboarding_completed_at = input.onboardingCompletedAt;

  if (input.notificationPreferences !== undefined) {
    dbData.notification_preferences = {
      budgetAlerts: input.notificationPreferences.budgetAlerts,
      goalReminders: input.notificationPreferences.goalReminders,
      monthlyReports: input.notificationPreferences.monthlyReports,
      achievements: input.notificationPreferences.achievements,
      overspendingAlerts: input.notificationPreferences.overspendingAlerts,
    };
  }

  // Explicitly update updated_at to ensure it reflects current modification time
  dbData.updated_at = new Date().toISOString();

  const { data, error } = await supabaseAdmin
    .from('profiles')
    .update(dbData)
    .eq('id', userId)
    .select('*')
    .single();

  if (error || !data) {
    throw new AppError('Failed to update profile', 500, { code: 'PROFILE_UPDATE_FAILED', details: error?.message });
  }

  return mapDbRowToProfile(data as DbProfileRow);
}
