-- ============================================================================
-- DaisyWallet Migration 012: Add payment_method to expenses and seed categories
-- ============================================================================

-- Alter table to add payment_method check constraint
alter table public.expenses
add column if not exists payment_method text not null default 'cash'
check (payment_method in ('cash', 'upi', 'card', 'wallet', 'bank_transfer'));

-- Add explicit indexes for faster filtering
create index if not exists idx_expenses_deleted_at on public.expenses (deleted_at);
create index if not exists idx_expenses_category_id on public.expenses (category_id);
create index if not exists idx_expenses_expense_date on public.expenses (expense_date desc);
create index if not exists idx_expenses_user_id on public.expenses (user_id);

-- Seed missing default categories matching standard category codes without deleting existing data
insert into public.expense_categories (name, slug, emoji, color, dark_color, sort_order, is_system)
values
  ('Bills',           'bills',             '💡', '#FFF2A8', '#907020',  11, true),
  ('Other',           'other',             '📦', '#FFD9E8', '#A04060',  12, true)
on conflict (lower(slug)) do nothing;
