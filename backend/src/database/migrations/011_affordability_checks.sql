-- ============================================================================
-- DaisyWallet Migration 011: Affordability Checks
-- History of "Can I Afford This?" queries (Goals page, Phase 13)
-- ============================================================================

create table if not exists public.affordability_checks (
  id                uuid primary key default gen_random_uuid(),
  user_id           uuid not null references public.profiles (id) on delete cascade,
  item_name         text not null default '' check (char_length(item_name) <= 120),
  item_price        numeric(12, 2) not null check (item_price > 0),
  verdict           text not null check (verdict in ('yes', 'maybe', 'no')),
  remaining_budget  numeric(12, 2),
  savings_impact    numeric(12, 2),
  goal_impact       jsonb not null default '[]'::jsonb,
  budget_health     text check (budget_health in ('excellent', 'good', 'fair', 'poor')),
  explanation       jsonb not null default '[]'::jsonb,
  created_at        timestamptz not null default now()
);

create index if not exists idx_affordability_checks_user
  on public.affordability_checks (user_id, created_at desc);

-- RLS
alter table public.affordability_checks enable row level security;

create policy "affordability_checks_select_own"
  on public.affordability_checks for select
  using (user_id = auth.uid());

create policy "affordability_checks_insert_own"
  on public.affordability_checks for insert
  with check (user_id = auth.uid());
