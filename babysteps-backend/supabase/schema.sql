-- babysteps. — Supabase PostgreSQL Schema
-- Run this in Supabase Dashboard -> SQL Editor.
-- All tables are accessed exclusively by the Node.js backend via the Service Role key.
-- RLS is enabled with no anon policies so direct client access is blocked by default.

create extension if not exists pgcrypto;

-- 1. Users
create table if not exists public.users (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  password_hash text not null,
  name text not null,
  nickname text not null,
  pronouns text not null default 'none',
  avatar text not null default '',
  streak integer not null default 0,
  last_active_date text,
  settings jsonb not null default '{
    "defaultVisibility": "private",
    "shareGoals": true,
    "shareProgress": true,
    "shareTasks": false,
    "emailNotifications": true,
    "inAppNotifications": true,
    "reminders": true
  }'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Auth Sessions (supports real logout / token revocation & multi-device tracking)
create table if not exists public.sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  token_hash text not null unique,
  device_label text not null default 'Android App',
  expires_at timestamptz not null,
  revoked_at timestamptz,
  created_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now()
);
create index if not exists idx_sessions_user_id on public.sessions(user_id);
create index if not exists idx_sessions_token_hash on public.sessions(token_hash);

-- 3. Partner Invitations
create table if not exists public.partner_invitations (
  id uuid primary key default gen_random_uuid(),
  inviter_id uuid not null references public.users(id) on delete cascade,
  invitee_email text not null,
  invitee_nickname text not null default '',
  invitee_pronouns text not null default 'none',
  status text not null default 'pending' check (status in ('pending', 'accepted', 'declined', 'cancelled')),
  created_at timestamptz not null default now(),
  responded_at timestamptz
);
create index if not exists idx_invites_email_status on public.partner_invitations(invitee_email, status);
create index if not exists idx_invites_inviter on public.partner_invitations(inviter_id);

-- 4. Partner Connections (unique private pair & deterministic room ID)
create table if not exists public.partner_connections (
  id uuid primary key default gen_random_uuid(),
  user_a_id uuid not null references public.users(id) on delete cascade,
  user_b_id uuid not null references public.users(id) on delete cascade,
  room_id text not null unique,
  connected_at timestamptz not null default now(),
  constraint chk_pair_order check (user_a_id::text < user_b_id::text),
  constraint uniq_user_a unique (user_a_id),
  constraint uniq_user_b unique (user_b_id)
);

-- 5. Synced Goals (personal / partner-shared / couple-shared)
create table if not exists public.goals (
  id text primary key,
  owner_user_id uuid not null references public.users(id) on delete cascade,
  pair_room_id text,
  is_shared_couple_goal boolean not null default false,
  title text not null,
  description text not null default '',
  category text not null default 'personal',
  deadline text not null,
  priority text not null default 'medium',
  visibility text not null default 'private' check (visibility in ('private', 'shared')),
  progress integer not null default 0 check (progress >= 0 and progress <= 100),
  milestones jsonb not null default '[]'::jsonb,
  notes text not null default '',
  updates jsonb not null default '[]'::jsonb,
  created_at text not null,
  updated_at timestamptz not null default now()
);
create index if not exists idx_goals_owner on public.goals(owner_user_id);
create index if not exists idx_goals_pair_room on public.goals(pair_room_id);

-- 6. Personal Tasks
create table if not exists public.tasks (
  id text primary key,
  user_id uuid not null references public.users(id) on delete cascade,
  title text not null,
  priority text not null default 'medium',
  due_date text not null,
  category text not null default 'Personal',
  completed boolean not null default false,
  completed_at text,
  subtasks jsonb not null default '[]'::jsonb,
  recurring text not null default 'none',
  reminder text,
  updated_at timestamptz not null default now()
);
create index if not exists idx_tasks_user on public.tasks(user_id);

-- 7. Friendly Challenges / Bets
create table if not exists public.bets (
  id text primary key,
  pair_room_id text,
  challenger_id uuid not null references public.users(id) on delete cascade,
  target_id uuid not null references public.users(id) on delete cascade,
  title text not null,
  description text not null default '',
  deadline text not null,
  reward text not null default '',
  proof_required boolean not null default false,
  proof_note text not null default '',
  proof_submitted boolean not null default false,
  notes text not null default '',
  status text not null default 'pending' check (status in ('pending', 'active', 'completed', 'declined', 'negotiating', 'cancelled')),
  created_at text not null,
  reward_fulfilled boolean not null default false,
  updated_at timestamptz not null default now()
);
create index if not exists idx_bets_pair on public.bets(pair_room_id);
create index if not exists idx_bets_users on public.bets(challenger_id, target_id);

-- 8. Partner Encouragements / Cheers
create table if not exists public.encouragements (
  id text primary key,
  pair_room_id text not null,
  from_user_id uuid not null references public.users(id) on delete cascade,
  text text not null,
  emoji text not null default '❤️',
  at timestamptz not null default now()
);
create index if not exists idx_encouragements_pair on public.encouragements(pair_room_id, at desc);

-- 9. Notifications
create table if not exists public.notifications (
  id text primary key,
  user_id uuid not null references public.users(id) on delete cascade,
  text text not null,
  kind text not null default 'goal',
  route text not null default '/dashboard',
  read boolean not null default false,
  at timestamptz not null default now()
);
create index if not exists idx_notifications_user on public.notifications(user_id, at desc);

-- 10. Ephemeral Chat Relay Queue (offline delivery buffer ONLY)
-- Primary chat history backups live in each user's own Google Drive appDataFolder.
-- Messages are held here until the recipient acknowledges receipt (or pruned after delivery).
create table if not exists public.chat_relay (
  id text primary key,
  room_id text not null,
  sender_id uuid not null references public.users(id) on delete cascade,
  recipient_id uuid not null references public.users(id) on delete cascade,
  body text not null,
  reaction text,
  sent_at timestamptz not null default now(),
  delivered_at timestamptz,
  read_at timestamptz
);
create index if not exists idx_chat_relay_room_sent on public.chat_relay(room_id, sent_at asc);
create index if not exists idx_chat_relay_recipient_pending on public.chat_relay(recipient_id, delivered_at);

-- Lock down all tables from public/anon Supabase client access
alter table public.users enable row level security;
alter table public.sessions enable row level security;
alter table public.partner_invitations enable row level security;
alter table public.partner_connections enable row level security;
alter table public.goals enable row level security;
alter table public.tasks enable row level security;
alter table public.bets enable row level security;
alter table public.encouragements enable row level security;
alter table public.notifications enable row level security;
alter table public.chat_relay enable row level security;

-- Explicitly grant privileges to service_role (required for newer Supabase sb_secret_ keys)
grant usage on schema public to service_role;
grant all privileges on all tables in schema public to service_role;
grant all privileges on all sequences in schema public to service_role;
alter default privileges in schema public grant all on tables to service_role;
alter default privileges in schema public grant all on sequences to service_role;
