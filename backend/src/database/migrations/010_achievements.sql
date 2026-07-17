-- ============================================================================
-- DaisyWallet Migration 010: Achievements
-- Gamification badges (Profile & Report pages)
-- ============================================================================

create table if not exists public.achievements (
  id            uuid primary key default gen_random_uuid(),
  slug          text not null unique check (char_length(slug) between 1 and 60),
  name          text not null check (char_length(name) between 1 and 80),
  emoji         text not null default '🏆' check (char_length(emoji) <= 10),
  description   text not null default '',
  criteria      jsonb not null default '{}'::jsonb,
  sort_order    integer not null default 0,
  is_active     boolean not null default true,
  created_at    timestamptz not null default now()
);

-- Seed achievements matching the frontend Profile page
insert into public.achievements (slug, name, emoji, description, sort_order, criteria)
values
  ('first-expense',     'First Expense Logged',  '🌸', 'Log your very first expense.',                    1, '{"expenseCount": 1}'::jsonb),
  ('seven-day-streak',  '7-Day Streak',          '🔥', 'Log expenses 7 days in a row.',                   2, '{"streakDays": 7}'::jsonb),
  ('first-1000-saved',  'First ₹1,000 Saved',    '💰', 'Save at least ₹1,000 in a month.',                3, '{"monthlySavings": 1000}'::jsonb),
  ('goal-achieved',     'Goal Achieved',         '🎯', 'Complete any savings goal.',                    4, '{"goalsCompleted": 1}'::jsonb),
  ('budget-boss',       'Budget Boss',           '⭐', 'Stay within budget for an entire month.',         5, '{"budgetUtilizationMax": 1.0}'::jsonb),
  ('smart-saver',       'Smart Saver',           '🌼', 'Save at least 20% of your monthly budget.',       6, '{"savingsRateMin": 0.20}'::jsonb)
on conflict (slug) do nothing;

-- Tracks which achievements each user has earned
create table if not exists public.user_achievements (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid not null references public.profiles (id) on delete cascade,
  achievement_id  uuid not null references public.achievements (id) on delete cascade,
  earned_at       timestamptz not null default now(),

  constraint user_achievements_unique unique (user_id, achievement_id)
);

create index if not exists idx_user_achievements_user
  on public.user_achievements (user_id, earned_at desc);

-- RLS
alter table public.achievements enable row level security;
alter table public.user_achievements enable row level security;

create policy "achievements_select_all"
  on public.achievements for select
  using (is_active = true);

create policy "user_achievements_select_own"
  on public.user_achievements for select
  using (user_id = auth.uid());

create policy "user_achievements_insert_own"
  on public.user_achievements for insert
  with check (user_id = auth.uid());
