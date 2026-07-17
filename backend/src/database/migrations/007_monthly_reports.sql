-- ============================================================================
-- DaisyWallet Migration 007: Monthly Reports
-- Generated end-of-month financial reports (Report page, Dashboard score)
-- ============================================================================

create table if not exists public.monthly_reports (
  id                  uuid primary key default gen_random_uuid(),
  user_id             uuid not null references public.profiles (id) on delete cascade,
  year                integer not null check (year between 2000 and 2100),
  month               integer not null check (month between 1 and 12),
  financial_score     integer not null default 0 check (financial_score between 0 and 100),
  score_breakdown     jsonb not null default '{
    "budgetDiscipline": 0,
    "savingsProgress": 0,
    "goalCompletion": 0,
    "spendingConsistency": 0,
    "smartHabits": 0
  }'::jsonb,
  monthly_summary     jsonb not null default '{}'::jsonb,
  savings_summary     jsonb not null default '{}'::jsonb,
  largest_expense     jsonb,
  best_category       jsonb,
  worst_category      jsonb,
  budget_health       text not null default 'good'
                      check (budget_health in ('excellent', 'good', 'fair', 'poor')),
  goal_progress       jsonb not null default '[]'::jsonb,
  recommendations     jsonb not null default '[]'::jsonb,
  daisy_advice        jsonb not null default '[]'::jsonb,
  insights            jsonb not null default '[]'::jsonb,
  highlights          jsonb not null default '{}'::jsonb,
  generated_at        timestamptz not null default now(),
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now(),

  constraint monthly_reports_user_period_unique unique (user_id, year, month)
);

create index if not exists idx_monthly_reports_user_period
  on public.monthly_reports (user_id, year desc, month desc);

create index if not exists idx_monthly_reports_generated
  on public.monthly_reports (user_id, generated_at desc);

create trigger monthly_reports_set_updated_at
  before update on public.monthly_reports
  for each row execute function public.set_updated_at();

-- RLS
alter table public.monthly_reports enable row level security;

create policy "monthly_reports_select_own"
  on public.monthly_reports for select
  using (user_id = auth.uid());

create policy "monthly_reports_insert_own"
  on public.monthly_reports for insert
  with check (user_id = auth.uid());

create policy "monthly_reports_update_own"
  on public.monthly_reports for update
  using (user_id = auth.uid());
