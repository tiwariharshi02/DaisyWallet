-- ============================================================================
-- DaisyWallet Migration 004: Monthly Budgets & Category Allocations
-- One budget record per user per month + per-category limits
-- ============================================================================

create table if not exists public.monthly_budgets (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid not null references public.profiles (id) on delete cascade,
  year            integer not null check (year between 2000 and 2100),
  month           integer not null check (month between 1 and 12),
  total_amount    numeric(12, 2) not null check (total_amount >= 0),
  savings_target  numeric(12, 2) not null default 0 check (savings_target >= 0),
  notes           text,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),

  constraint monthly_budgets_user_period_unique unique (user_id, year, month),
  constraint monthly_budgets_savings_within_total check (savings_target <= total_amount)
);

create index if not exists idx_monthly_budgets_user_period
  on public.monthly_budgets (user_id, year desc, month desc);

create trigger monthly_budgets_set_updated_at
  before update on public.monthly_budgets
  for each row execute function public.set_updated_at();

-- Per-category budget allocation for a given month (Budget Setup / Dashboard)
create table if not exists public.category_budget_allocations (
  id                uuid primary key default gen_random_uuid(),
  monthly_budget_id uuid not null references public.monthly_budgets (id) on delete cascade,
  category_id       uuid not null references public.expense_categories (id) on delete restrict,
  allocated_amount  numeric(12, 2) not null check (allocated_amount >= 0),
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now(),

  constraint category_budget_allocations_unique unique (monthly_budget_id, category_id)
);

create index if not exists idx_category_budget_allocations_budget
  on public.category_budget_allocations (monthly_budget_id);

create trigger category_budget_allocations_set_updated_at
  before update on public.category_budget_allocations
  for each row execute function public.set_updated_at();

-- RLS
alter table public.monthly_budgets enable row level security;
alter table public.category_budget_allocations enable row level security;

create policy "monthly_budgets_select_own"
  on public.monthly_budgets for select
  using (user_id = auth.uid());

create policy "monthly_budgets_insert_own"
  on public.monthly_budgets for insert
  with check (user_id = auth.uid());

create policy "monthly_budgets_update_own"
  on public.monthly_budgets for update
  using (user_id = auth.uid());

create policy "monthly_budgets_delete_own"
  on public.monthly_budgets for delete
  using (user_id = auth.uid());

create policy "category_budget_allocations_select_own"
  on public.category_budget_allocations for select
  using (
    exists (
      select 1 from public.monthly_budgets mb
      where mb.id = monthly_budget_id and mb.user_id = auth.uid()
    )
  );

create policy "category_budget_allocations_insert_own"
  on public.category_budget_allocations for insert
  with check (
    exists (
      select 1 from public.monthly_budgets mb
      where mb.id = monthly_budget_id and mb.user_id = auth.uid()
    )
  );

create policy "category_budget_allocations_update_own"
  on public.category_budget_allocations for update
  using (
    exists (
      select 1 from public.monthly_budgets mb
      where mb.id = monthly_budget_id and mb.user_id = auth.uid()
    )
  );

create policy "category_budget_allocations_delete_own"
  on public.category_budget_allocations for delete
  using (
    exists (
      select 1 from public.monthly_budgets mb
      where mb.id = monthly_budget_id and mb.user_id = auth.uid()
    )
  );
