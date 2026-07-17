-- ============================================================================
-- DaisyWallet Migration 003: Expenses
-- Individual spending transactions
-- ============================================================================

create table if not exists public.expenses (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null references public.profiles (id) on delete cascade,
  category_id   uuid not null references public.expense_categories (id) on delete restrict,
  emoji         text not null default '📌' check (char_length(emoji) <= 10),
  title         text not null default '' check (char_length(title) <= 120),
  note          text not null default '' check (char_length(note) <= 500),
  amount        numeric(12, 2) not null check (amount > 0),
  payment_method text not null default 'cash' check (payment_method in ('cash', 'upi', 'card', 'wallet', 'bank_transfer')),
  expense_date  date not null default current_date,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  deleted_at    timestamptz
);

create index if not exists idx_expenses_user_date
  on public.expenses (user_id, expense_date desc)
  where deleted_at is null;

create index if not exists idx_expenses_user_category
  on public.expenses (user_id, category_id)
  where deleted_at is null;

create index if not exists idx_expenses_user_created
  on public.expenses (user_id, created_at desc)
  where deleted_at is null;

-- Explicit indexes requested by user
create index if not exists idx_expenses_deleted_at on public.expenses (deleted_at);
create index if not exists idx_expenses_category_id on public.expenses (category_id);
create index if not exists idx_expenses_expense_date on public.expenses (expense_date desc);
create index if not exists idx_expenses_user_id on public.expenses (user_id);

-- Full-text search on title + note (Phase 4 search feature)
create index if not exists idx_expenses_search
  on public.expenses using gin (
    to_tsvector('english', coalesce(title, '') || ' ' || coalesce(note, ''))
  )
  where deleted_at is null;

create trigger expenses_set_updated_at
  before update on public.expenses
  for each row execute function public.set_updated_at();

-- RLS
alter table public.expenses enable row level security;

create policy "expenses_select_own"
  on public.expenses for select
  using (user_id = auth.uid() and deleted_at is null);

create policy "expenses_insert_own"
  on public.expenses for insert
  with check (user_id = auth.uid());

create policy "expenses_update_own"
  on public.expenses for update
  using (user_id = auth.uid() and deleted_at is null);

create policy "expenses_delete_own"
  on public.expenses for delete
  using (user_id = auth.uid());
