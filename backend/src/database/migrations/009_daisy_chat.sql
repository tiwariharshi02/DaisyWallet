-- ============================================================================
-- DaisyWallet Migration 009: Daisy AI Chat
-- Conversation sessions + message history (Daisy page, Phase 12)
-- ============================================================================

-- Chat sessions for grouping messages, favorites, and recent chats
create table if not exists public.daisy_chat_sessions (
  id                uuid primary key default gen_random_uuid(),
  user_id           uuid not null references public.profiles (id) on delete cascade,
  title             text not null default 'New Chat' check (char_length(title) <= 120),
  is_favorite       boolean not null default false,
  last_message_at   timestamptz not null default now(),
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now(),
  deleted_at        timestamptz
);

create index if not exists idx_daisy_chat_sessions_user_recent
  on public.daisy_chat_sessions (user_id, last_message_at desc)
  where deleted_at is null;

create index if not exists idx_daisy_chat_sessions_user_favorites
  on public.daisy_chat_sessions (user_id, is_favorite)
  where is_favorite = true and deleted_at is null;

create trigger daisy_chat_sessions_set_updated_at
  before update on public.daisy_chat_sessions
  for each row execute function public.set_updated_at();

-- Individual chat messages (prompt from user, response from Daisy)
create table if not exists public.daisy_chat_history (
  id          uuid primary key default gen_random_uuid(),
  session_id  uuid not null references public.daisy_chat_sessions (id) on delete cascade,
  user_id     uuid not null references public.profiles (id) on delete cascade,
  role        text not null check (role in ('user', 'assistant')),
  content     text not null check (char_length(content) between 1 and 4000),
  metadata    jsonb not null default '{}'::jsonb,
  created_at  timestamptz not null default now()
);

create index if not exists idx_daisy_chat_history_session
  on public.daisy_chat_history (session_id, created_at asc);

create index if not exists idx_daisy_chat_history_user
  on public.daisy_chat_history (user_id, created_at desc);

-- Bump session last_message_at when a new message is added
create or replace function public.bump_chat_session_timestamp()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.daisy_chat_sessions
  set last_message_at = new.created_at, updated_at = now()
  where id = new.session_id;
  return new;
end;
$$;

create trigger daisy_chat_history_bump_session
  after insert on public.daisy_chat_history
  for each row execute function public.bump_chat_session_timestamp();

-- RLS
alter table public.daisy_chat_sessions enable row level security;
alter table public.daisy_chat_history enable row level security;

create policy "daisy_chat_sessions_select_own"
  on public.daisy_chat_sessions for select
  using (user_id = auth.uid() and deleted_at is null);

create policy "daisy_chat_sessions_insert_own"
  on public.daisy_chat_sessions for insert
  with check (user_id = auth.uid());

create policy "daisy_chat_sessions_update_own"
  on public.daisy_chat_sessions for update
  using (user_id = auth.uid() and deleted_at is null);

create policy "daisy_chat_sessions_delete_own"
  on public.daisy_chat_sessions for delete
  using (user_id = auth.uid());

create policy "daisy_chat_history_select_own"
  on public.daisy_chat_history for select
  using (user_id = auth.uid());

create policy "daisy_chat_history_insert_own"
  on public.daisy_chat_history for insert
  with check (
    user_id = auth.uid() and
    exists (
      select 1 from public.daisy_chat_sessions s
      where s.id = session_id and s.user_id = auth.uid()
    )
  );

create policy "daisy_chat_history_delete_own"
  on public.daisy_chat_history for delete
  using (user_id = auth.uid());
