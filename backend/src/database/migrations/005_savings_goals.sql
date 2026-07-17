-- ============================================================================
-- DaisyWallet Migration 005: Savings Goals & Contributions
-- Goals (Pink Dress, Headphones, Goa Trip) + manual savings deposits
-- ============================================================================

create table if not exists public.savings_goals (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid not null references public.profiles (id) on delete cascade,
  name            text not null check (char_length(name) between 1 and 120),
  emoji           text not null default '🎯' check (char_length(emoji) <= 10),
  color           text not null default '#F8C8DC' check (color ~ '^#[0-9A-Fa-f]{6}$'),
  target_amount   numeric(12, 2) not null check (target_amount > 0),
  saved_amount    numeric(12, 2) not null default 0 check (saved_amount >= 0),
  deadline        date,
  status          text not null default 'active'
                  check (status in ('active', 'completed', 'archived')),
  completed_at    timestamptz,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  deleted_at      timestamptz,

  constraint savings_goals_saved_within_target check (saved_amount <= target_amount * 1.5)
);

create index if not exists idx_savings_goals_user_status
  on public.savings_goals (user_id, status)
  where deleted_at is null;

create index if not exists idx_savings_goals_user_deadline
  on public.savings_goals (user_id, deadline)
  where deleted_at is null and status = 'active';

create trigger savings_goals_set_updated_at
  before update on public.savings_goals
  for each row execute function public.set_updated_at();

-- Auto-mark goal completed when saved_amount reaches target
create or replace function public.check_goal_completion()
returns trigger
language plpgsql
as $$
begin
  if new.saved_amount >= new.target_amount and new.status = 'active' then
    new.status = 'completed';
    new.completed_at = coalesce(new.completed_at, now());
  end if;
  return new;
end;
$$;

create trigger savings_goals_check_completion
  before insert or update on public.savings_goals
  for each row execute function public.check_goal_completion();

-- Individual contributions toward a goal
create table if not exists public.goal_contributions (
  id              uuid primary key default gen_random_uuid(),
  goal_id         uuid not null references public.savings_goals (id) on delete cascade,
  user_id         uuid not null references public.profiles (id) on delete cascade,
  amount          numeric(12, 2) not null check (amount > 0),
  note            text not null default '' check (char_length(note) <= 300),
  contributed_at  timestamptz not null default now(),
  created_at      timestamptz not null default now()
);

create index if not exists idx_goal_contributions_goal
  on public.goal_contributions (goal_id, contributed_at desc);

create index if not exists idx_goal_contributions_user
  on public.goal_contributions (user_id, contributed_at desc);

-- Keep savings_goals.saved_amount in sync with contributions
create or replace function public.sync_goal_saved_amount()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  target_goal_id uuid;
  new_total numeric(12, 2);
begin
  target_goal_id := coalesce(new.goal_id, old.goal_id);

  select coalesce(sum(amount), 0)
  into new_total
  from public.goal_contributions
  where goal_id = target_goal_id;

  update public.savings_goals
  set saved_amount = new_total, updated_at = now()
  where id = target_goal_id;

  return coalesce(new, old);
end;
$$;

create trigger goal_contributions_sync_saved
  after insert or update or delete on public.goal_contributions
  for each row execute function public.sync_goal_saved_amount();

-- RLS
alter table public.savings_goals enable row level security;
alter table public.goal_contributions enable row level security;

create policy "savings_goals_select_own"
  on public.savings_goals for select
  using (user_id = auth.uid() and deleted_at is null);

create policy "savings_goals_insert_own"
  on public.savings_goals for insert
  with check (user_id = auth.uid());

create policy "savings_goals_update_own"
  on public.savings_goals for update
  using (user_id = auth.uid() and deleted_at is null);

create policy "savings_goals_delete_own"
  on public.savings_goals for delete
  using (user_id = auth.uid());

create policy "goal_contributions_select_own"
  on public.goal_contributions for select
  using (user_id = auth.uid());

create policy "goal_contributions_insert_own"
  on public.goal_contributions for insert
  with check (
    user_id = auth.uid() and
    exists (
      select 1 from public.savings_goals g
      where g.id = goal_id and g.user_id = auth.uid()
    )
  );

create policy "goal_contributions_delete_own"
  on public.goal_contributions for delete
  using (user_id = auth.uid());
