-- ============================================================================
-- DaisyWallet Migration 013: Add daisy_tip notification type support
-- ============================================================================

-- Safe drop of inline check constraints containing type check values
DO $$
DECLARE
    r RECORD;
BEGIN
    FOR r IN
        SELECT constraint_name
        FROM information_schema.constraint_column_usage
        WHERE table_name = 'notifications' AND column_name = 'type' AND constraint_name LIKE '%type%'
    LOOP
        EXECUTE 'ALTER TABLE public.notifications DROP CONSTRAINT ' || r.constraint_name;
    END LOOP;
END $$;

-- Add updated check constraint to table supporting daisy_tip type
ALTER TABLE public.notifications ADD CONSTRAINT notifications_type_check CHECK (type IN (
  'budget_alert',
  'goal_reminder',
  'monthly_report_ready',
  'achievement',
  'overspending_alert',
  'daisy_tip'
));
