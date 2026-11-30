-- Additive only. Existing tables and policies are not changed.

create table public.content_play_starts (
  id uuid primary key default gen_random_uuid(),
  user_id text not null,
  email text,
  username text,
  course_id text not null,
  play_started_at timestamptz not null default now(),
  one_second_at timestamptz,
  created_at timestamptz not null default now(),
  unique (user_id, course_id)
);

create index content_play_starts_email_idx on public.content_play_starts (email);

alter table public.content_play_starts enable row level security;

revoke all on public.content_play_starts from anon, authenticated, public;
