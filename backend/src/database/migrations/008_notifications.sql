-- ============================================================================
-- DaisyWallet Migration 008: Notifications
-- In-app alerts: budget, goals, reports, achievements, overspending
-- ============================================================================

create table if not exists public.notifications (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references public.profiles (id) on delete cascade,
  type        text not null check (type in (
    'budget_alert',
    'goal_reminder',
    'monthly_report_ready',
    'achievement',
    'overspending_alert',
    'daisy_tip'
  )),
  title       text not null check (char_length(title) between 1 and 120),
  message     text not null check (char_length(message) between 1 and 500),
  emoji       text not null default '🔔' check (char_length(emoji) <= 10),
  metadata    jsonb not null default '{}'::jsonb,
  is_read     boolean not null default false,
  read_at     timestamptz,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  deleted_at  timestamptz
);

create index if not exists idx_notifications_user_unread
  on public.notifications (user_id, created_at desc)
  where is_read = false and deleted_at is null;

create index if not exists idx_notifications_user_created
  on public.notifications (user_id, created_at desc)
  where deleted_at is null;

create index if not exists idx_notifications_user_type
  on public.notifications (user_id, type)
  where deleted_at is null;

create trigger notifications_set_updated_at
  before update on public.notifications
  for each row execute function public.set_updated_at();

-- Auto-set read_at when is_read flips to true
create or replace function public.set_notification_read_at()
returns trigger
language plpgsql
as $$
begin
  if new.is_read = true and old.is_read = false then
    new.read_at = now();
  elsif new.is_read = false then
    new.read_at = null;
  end if;
  return new;
end;
$$;

create trigger notifications_set_read_at
  before update on public.notifications
  for each row execute function public.set_notification_read_at();

-- RLS
alter table public.notifications enable row level security;

create policy "notifications_select_own"
  on public.notifications for select
  using (user_id = auth.uid() and deleted_at is null);

create policy "notifications_insert_own"
  on public.notifications for insert
  with check (user_id = auth.uid());

create policy "notifications_update_own"
  on public.notifications for update
  using (user_id = auth.uid() and deleted_at is null);

create policy "notifications_delete_own"
  on public.notifications for delete
  using (user_id = auth.uid());
