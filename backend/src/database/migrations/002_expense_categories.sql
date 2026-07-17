-- ============================================================================
-- DaisyWallet Migration 002: Expense Categories
-- System defaults (user_id NULL) + per-user custom categories
-- ============================================================================

create table if not exists public.expense_categories (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid references public.profiles (id) on delete cascade,
  name        text not null check (char_length(name) between 1 and 80),
  slug        text not null check (char_length(slug) between 1 and 80),
  emoji       text not null default '📌' check (char_length(emoji) <= 10),
  color       text not null default '#EADCF8' check (color ~ '^#[0-9A-Fa-f]{6}$'),
  dark_color  text not null default '#8060B0' check (dark_color ~ '^#[0-9A-Fa-f]{6}$'),
  sort_order  integer not null default 0,
  is_system   boolean not null default false,
  is_active   boolean not null default true,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  deleted_at  timestamptz,

  -- System categories have no owner; user categories must have user_id
  constraint expense_categories_owner_check check (
    (is_system = true and user_id is null) or
    (is_system = false and user_id is not null)
  )
);

-- Unique name per user (system categories use NULL user_id)
create unique index if not exists idx_expense_categories_user_name
  on public.expense_categories (coalesce(user_id, '00000000-0000-0000-0000-000000000000'::uuid), lower(name))
  where deleted_at is null;

create unique index if not exists idx_expense_categories_user_slug
  on public.expense_categories (coalesce(user_id, '00000000-0000-0000-0000-000000000000'::uuid), lower(slug))
  where deleted_at is null;

create index if not exists idx_expense_categories_user_id
  on public.expense_categories (user_id)
  where deleted_at is null;

create index if not exists idx_expense_categories_system
  on public.expense_categories (is_system, sort_order)
  where is_system = true and deleted_at is null;

create unique index if not exists idx_expense_categories_system_slug
  on public.expense_categories (lower(slug))
  where is_system = true and deleted_at is null;

create trigger expense_categories_set_updated_at
  before update on public.expense_categories
  for each row execute function public.set_updated_at();

-- Seed system categories matching the DaisyWallet frontend
insert into public.expense_categories (name, slug, emoji, color, dark_color, sort_order, is_system)
values
  ('Food & Drinks',    'food-drinks',       '🍕', '#FFB8D4', '#C0607A',  1, true),
  ('Coffee & Snacks',  'coffee-snacks',     '☕', '#FFE4C4', '#A07040',  2, true),
  ('Transport',        'transport',         '🚕', '#CFEFFF', '#5A8BB0',  3, true),
  ('Shopping',         'shopping',          '🛍', '#EADCF8', '#8060B0',  4, true),
  ('Education',        'education',         '📚', '#D8F3DC', '#2D7A50',  5, true),
  ('Entertainment',    'entertainment',     '🎬', '#FFF2A8', '#907020',  6, true),
  ('Health',           'health',            '💊', '#FFE0E0', '#B05050',  7, true),
  ('Gifts',            'gifts',             '🎁', '#FFD9E8', '#A04060',  8, true),
  ('Subscriptions',    'subscriptions',     '📱', '#E8F4FF', '#4070A0',  9, true),
  ('Savings',          'savings',           '💰', '#FFD1B3', '#B06030', 10, true)
on conflict do nothing;

-- RLS
alter table public.expense_categories enable row level security;

create policy "expense_categories_select"
  on public.expense_categories for select
  using (
    deleted_at is null and (
      is_system = true or user_id = auth.uid()
    )
  );

create policy "expense_categories_insert_own"
  on public.expense_categories for insert
  with check (user_id = auth.uid() and is_system = false);

create policy "expense_categories_update_own"
  on public.expense_categories for update
  using (user_id = auth.uid() and is_system = false and deleted_at is null);

create policy "expense_categories_delete_own"
  on public.expense_categories for delete
  using (user_id = auth.uid() and is_system = false);
