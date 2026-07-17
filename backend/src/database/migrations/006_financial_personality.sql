-- ============================================================================
-- DaisyWallet Migration 006: Financial Personality
-- Catalog of personality types + per-user monthly assignments
-- ============================================================================

-- Lookup table of all DaisyWallet financial personalities
create table if not exists public.financial_personality_types (
  id            uuid primary key default gen_random_uuid(),
  slug          text not null unique check (char_length(slug) between 1 and 60),
  title         text not null check (char_length(title) between 1 and 80),
  description   text not null default '',
  badge_emoji   text not null default '🌸' check (char_length(badge_emoji) <= 10),
  criteria      jsonb not null default '{}'::jsonb,
  sort_order    integer not null default 0,
  is_active     boolean not null default true,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create trigger financial_personality_types_set_updated_at
  before update on public.financial_personality_types
  for each row execute function public.set_updated_at();

-- Seed personalities from DaisyWallet spec
insert into public.financial_personality_types (slug, title, description, badge_emoji, sort_order, criteria)
values
  (
    'cozy-saver',
    'Cozy Saver',
    'You love tucking money away and building a soft financial cushion.',
    '🌸',
    1,
    '{"savingsRateMin": 0.25, "impulseSpendMax": 0.10}'::jsonb
  ),
  (
    'shopping-bunny',
    'Shopping Bunny',
    'Retail therapy is real — you enjoy treating yourself to little joys.',
    '🛍',
    2,
    '{"shoppingShareMin": 0.25}'::jsonb
  ),
  (
    'berry-balanced',
    'Berry Balanced',
    'You strike a sweet balance between spending and saving.',
    '🍓',
    3,
    '{"budgetUtilizationMin": 0.50, "budgetUtilizationMax": 0.80}'::jsonb
  ),
  (
    'snackie-sweetheart',
    'Snackie Sweetheart',
    'Food and café visits are where most of your money goes — and you love it!',
    '☕',
    4,
    '{"foodShareMin": 0.30}'::jsonb
  ),
  (
    'oopsie-chick',
    'Oopsie Chick',
    'Impulse buys happen, but you are learning and improving every month.',
    '🐣',
    5,
    '{"overspendCategoriesMin": 2}'::jsonb
  ),
  (
    'plush-protector',
    'Plush Protector',
    'You guard your budget fiercely and rarely go over your limits.',
    '🛡',
    6,
    '{"budgetDisciplineMin": 0.85}'::jsonb
  ),
  (
    'daisys-favorite',
    'Daisy''s Favorite',
    'Exceptional all-round financial habits — Daisy is so proud of you!',
    '🌼',
    7,
    '{"financialScoreMin": 90}'::jsonb
  )
on conflict (slug) do nothing;

-- User's assigned personality per month (snapshot for history)
create table if not exists public.financial_personality (
  id                    uuid primary key default gen_random_uuid(),
  user_id               uuid not null references public.profiles (id) on delete cascade,
  personality_type_id   uuid not null references public.financial_personality_types (id) on delete restrict,
  year                  integer not null check (year between 2000 and 2100),
  month                 integer not null check (month between 1 and 12),
  title                 text not null,
  description           text not null default '',
  badge_emoji           text not null default '🌸',
  reason                text not null default '',
  score_breakdown       jsonb not null default '{}'::jsonb,
  created_at            timestamptz not null default now(),
  updated_at            timestamptz not null default now(),

  constraint financial_personality_user_period_unique unique (user_id, year, month)
);

create index if not exists idx_financial_personality_user_period
  on public.financial_personality (user_id, year desc, month desc);

create trigger financial_personality_set_updated_at
  before update on public.financial_personality
  for each row execute function public.set_updated_at();

-- RLS
alter table public.financial_personality_types enable row level security;
alter table public.financial_personality enable row level security;

create policy "financial_personality_types_select_all"
  on public.financial_personality_types for select
  using (is_active = true);

create policy "financial_personality_select_own"
  on public.financial_personality for select
  using (user_id = auth.uid());

create policy "financial_personality_insert_own"
  on public.financial_personality for insert
  with check (user_id = auth.uid());

create policy "financial_personality_update_own"
  on public.financial_personality for update
  using (user_id = auth.uid());
