-- Jalankan sekali di Supabase SQL Editor.
create extension if not exists pgcrypto;

create table if not exists public.app_users (
  id uuid primary key default gen_random_uuid(),
  username text not null unique,
  password_hash text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.app_sessions (
  token_hash text primary key,
  user_id uuid not null references public.app_users(id) on delete cascade,
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);

create table if not exists public.courses (
  id text not null,
  user_id uuid not null references public.app_users(id) on delete cascade,
  data jsonb not null,
  primary key (id, user_id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.tasks (
  id text not null,
  user_id uuid not null references public.app_users(id) on delete cascade,
  data jsonb not null,
  primary key (id, user_id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.materials (
  id text not null,
  user_id uuid not null references public.app_users(id) on delete cascade,
  data jsonb not null,
  primary key (id, user_id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists courses_user_id_idx on public.courses(user_id);
create index if not exists tasks_user_id_idx on public.tasks(user_id);
create index if not exists materials_user_id_idx on public.materials(user_id);
create index if not exists sessions_expiry_idx on public.app_sessions(expires_at);

-- Akses database hanya melalui backend menggunakan SERVICE_ROLE_KEY.
-- Jangan aktifkan akses anon untuk tabel-tabel ini.
alter table public.app_users enable row level security;
alter table public.app_sessions enable row level security;
alter table public.courses enable row level security;
alter table public.tasks enable row level security;
alter table public.materials enable row level security;

insert into storage.buckets (id, name, public, file_size_limit)
values ('course-files', 'course-files', false, 104857600)
on conflict (id) do update set public = false, file_size_limit = 104857600;
