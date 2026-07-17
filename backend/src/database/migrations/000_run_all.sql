-- ============================================================================
-- DaisyWallet Migration 012: Run All Migrations
-- Convenience script — runs migrations 001–011 in order.
-- Execute this single file in the Supabase SQL Editor, OR run each file individually.
-- ============================================================================

-- NOTE: This file is a reference index only.
-- Supabase SQL Editor runs one script at a time.
-- Run migrations in this order:
--
--   001_foundation.sql
--   002_expense_categories.sql
--   003_expenses.sql
--   004_monthly_budgets.sql
--   005_savings_goals.sql
--   006_financial_personality.sql
--   007_monthly_reports.sql
--   008_notifications.sql
--   009_daisy_chat.sql
--   010_achievements.sql
--   011_affordability_checks.sql
--
-- If you previously ran the old 001_profiles.sql, drop conflicting objects first
-- or run only migrations 002+ that add new tables.

select 'DaisyWallet schema ready — run migrations 001 through 011 individually.' as status;
