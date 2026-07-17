-- ============================================================================
-- DaisyWallet Migration 001: Foundation
-- Extensions, shared triggers, profiles table, auth signup hook
-- ============================================================================

-- Extensions (Supabase enables pgcrypto by default)
create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------------
-- Shared: auto-update updated_at on row change
-- ---------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- profiles — extends auth.users with DaisyWallet user data
-- One row per authenticated user. Linked 1:1 to Supabase Auth.
-- ---------------------------------------------------------------------------
create table if not exists public.profiles (
  id            uuid primary key references auth.users (id) on delete cascade,
  full_name     text not null default '' check (char_length(full_name) <= 100),
  email         text not null default '' check (char_length(email) <= 255),
  avatar_url    text,
  role          text not null default 'user' check (role in ('user', 'admin')),
  theme         text not null default 'default' check (theme in ('default', 'blossom', 'lavender', 'mint', 'sunset')),
  currency      text not null default 'INR' check (char_length(currency) = 3),
  monthly_budget numeric(12, 2) not null default 0 check (monthly_budget >= 0),
  financial_score integer not null default 0 check (financial_score between 0 and 100),
  notification_preferences jsonb not null default '{
    "budgetAlerts": true,
    "goalReminders": true,
    "monthlyReports": true,
    "achievements": true,
    "overspendingAlerts": true
  }'::jsonb,
  onboarding_completed_at timestamptz,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  deleted_at    timestamptz
);

create index if not exists idx_profiles_email on public.profiles (email) where deleted_at is null;
create index if not exists idx_profiles_deleted_at on public.profiles (deleted_at) where deleted_at is not null;

create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- Auto-create profile when a user signs up via Supabase Auth
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name, email)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    coalesce(new.email, '')
  );
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- RLS
alter table public.profiles enable row level security;

create policy "profiles_select_own"
  on public.profiles for select
  using (auth.uid() = id and deleted_at is null);

create policy "profiles_update_own"
  on public.profiles for update
  using (auth.uid() = id and deleted_at is null);

create policy "profiles_insert_own"
  on public.profiles for insert
  with check (auth.uid() = id);
