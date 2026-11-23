-- Sell AI single-workspace integration test schema.
-- Run once in Supabase → SQL Editor. Do not expose the service role key in the browser.
create extension if not exists pgcrypto;

create table if not exists public.workspaces (
  id uuid primary key,
  name text not null default 'My business',
  business_description text not null default '',
  industry text not null default '',
  currency text not null default 'USD',
  ai_style text not null default 'Friendly, helpful, and concise',
  business_information text not null default '',
  ai_enabled boolean not null default false,
  created_at timestamptz not null default now()
);

-- Safe to re-run for projects that were created with an earlier test schema.
alter table public.workspaces add column if not exists business_information text not null default '';
alter table public.workspaces add column if not exists ai_enabled boolean not null default false;

insert into public.workspaces (id, name)
values ('00000000-0000-4000-8000-000000000001', 'My business')
on conflict (id) do nothing;

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  name text not null,
  description text not null default '',
  price numeric(12,2),
  currency text not null default 'USD',
  available boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.business_faqs (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  question text not null,
  answer text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.conversations (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  channel text not null check (channel in ('telegram', 'instagram')),
  external_conversation_id text not null,
  external_user_id text not null,
  customer_name text not null default 'Customer',
  username text,
  ai_paused boolean not null default false,
  last_message_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  unique (workspace_id, channel, external_conversation_id)
);
create index if not exists conversations_workspace_recent_idx
  on public.conversations (workspace_id, last_message_at desc);

create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  external_message_id text,
  direction text not null check (direction in ('inbound', 'outbound')),
  body text not null,
  created_at timestamptz not null default now(),
  unique (workspace_id, external_message_id)
);
create index if not exists messages_conversation_created_idx
  on public.messages (conversation_id, created_at desc);

-- All browser access is denied. Trusted webhook/API routes use the service role key server-side.
alter table public.workspaces enable row level security;
alter table public.products enable row level security;
alter table public.business_faqs enable row level security;
alter table public.conversations enable row level security;
alter table public.messages enable row level security;
