-- Additive only. Existing columns and historical proofs are never rewritten.
-- Do not backfill effective_* or watched_seconds from legacy one_second_at.

alter table public.content_play_starts
  add column if not exists watched_seconds integer not null default 0,
  add column if not exists watch_tracking_started_at timestamptz,
  add column if not exists effective_1s_at timestamptz,
  add column if not exists effective_30s_at timestamptz,
  add column if not exists effective_60s_at timestamptz,
  add column if not exists effective_300s_at timestamptz,
  add column if not exists effective_600s_at timestamptz,
  add column if not exists effective_1s_recorded_at timestamptz,
  add column if not exists effective_30s_recorded_at timestamptz,
  add column if not exists effective_60s_recorded_at timestamptz,
  add column if not exists effective_300s_recorded_at timestamptz,
  add column if not exists effective_600s_recorded_at timestamptz,
  add column if not exists last_activity_at timestamptz,
  add column if not exists last_watch_accepted_at timestamptz;

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'content_play_starts_watched_seconds_nonneg'
  ) then
    alter table public.content_play_starts
      add constraint content_play_starts_watched_seconds_nonneg
      check (watched_seconds >= 0);
  end if;
end $$;

create table if not exists public.content_watch_heartbeats (
  heartbeat_id uuid primary key,
  user_id text not null,
  course_id text not null,
  delta_requested integer not null,
  accepted_seconds integer not null,
  created_at timestamptz not null default now()
);

create index if not exists content_watch_heartbeats_user_course_idx
  on public.content_watch_heartbeats (user_id, course_id, created_at desc);

alter table public.content_watch_heartbeats enable row level security;

revoke all on public.content_watch_heartbeats from anon, authenticated, public;

create or replace function public.apply_watch_heartbeat(
  p_user_id text,
  p_email text,
  p_username text,
  p_course_id text,
  p_heartbeat_id uuid,
  p_delta_seconds integer
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_now timestamptz := clock_timestamp();
  v_row public.content_play_starts%rowtype;
  v_requested integer;
  v_wall_cap integer;
  v_accepted integer;
  v_before integer;
  v_after integer;
  v_window_start timestamptz;
begin
  if p_user_id is null or p_course_id is null or p_heartbeat_id is null then
    return jsonb_build_object('ok', false, 'reason', 'invalid');
  end if;

  v_requested := greatest(0, least(coalesce(p_delta_seconds, 0), 30));

  insert into public.content_watch_heartbeats (
    heartbeat_id, user_id, course_id, delta_requested, accepted_seconds
  ) values (
    p_heartbeat_id, p_user_id, p_course_id, v_requested, 0
  )
  on conflict (heartbeat_id) do nothing;

  if not found then
    select accepted_seconds into v_accepted
    from public.content_watch_heartbeats
    where heartbeat_id = p_heartbeat_id;
    return jsonb_build_object(
      'ok', true,
      'duplicate', true,
      'acceptedSeconds', coalesce(v_accepted, 0)
    );
  end if;

  insert into public.content_play_starts (
    user_id, email, username, course_id
  ) values (
    p_user_id, p_email, p_username, p_course_id
  )
  on conflict (user_id, course_id) do nothing;

  select * into v_row
  from public.content_play_starts
  where user_id = p_user_id and course_id = p_course_id
  for update;

  if not found then
    update public.content_watch_heartbeats
      set accepted_seconds = 0
      where heartbeat_id = p_heartbeat_id;
    return jsonb_build_object('ok', false, 'reason', 'missing_row');
  end if;

  if v_row.last_watch_accepted_at is null then
    v_wall_cap := 30;
  else
    v_wall_cap := greatest(
      0,
      floor(extract(epoch from (v_now - v_row.last_watch_accepted_at)))::integer + 2
    );
  end if;

  v_accepted := least(v_requested, v_wall_cap, 30);
  v_before := coalesce(v_row.watched_seconds, 0);
  v_after := v_before + v_accepted;
  v_window_start := v_now - make_interval(secs => v_accepted);

  update public.content_watch_heartbeats
    set accepted_seconds = v_accepted
    where heartbeat_id = p_heartbeat_id;

  if v_accepted <= 0 then
    update public.content_play_starts
      set last_activity_at = v_now
      where id = v_row.id;
    return jsonb_build_object(
      'ok', true,
      'duplicate', false,
      'acceptedSeconds', 0,
      'watchedSeconds', v_before
    );
  end if;

  update public.content_play_starts set
    watched_seconds = v_after,
    watch_tracking_started_at = coalesce(watch_tracking_started_at, v_now),
    last_activity_at = v_now,
    last_watch_accepted_at = v_now,
    effective_1s_at = case
      when effective_1s_at is null and v_before < 1 and v_after >= 1
        then greatest(v_window_start, v_now - make_interval(secs => (v_after - 1)))
      else effective_1s_at
    end,
    effective_1s_recorded_at = case
      when effective_1s_recorded_at is null and v_before < 1 and v_after >= 1 then v_now
      else effective_1s_recorded_at
    end,
    effective_30s_at = case
      when effective_30s_at is null and v_before < 30 and v_after >= 30
        then greatest(v_window_start, v_now - make_interval(secs => (v_after - 30)))
      else effective_30s_at
    end,
    effective_30s_recorded_at = case
      when effective_30s_recorded_at is null and v_before < 30 and v_after >= 30 then v_now
      else effective_30s_recorded_at
    end,
    effective_60s_at = case
      when effective_60s_at is null and v_before < 60 and v_after >= 60
        then greatest(v_window_start, v_now - make_interval(secs => (v_after - 60)))
      else effective_60s_at
    end,
    effective_60s_recorded_at = case
      when effective_60s_recorded_at is null and v_before < 60 and v_after >= 60 then v_now
      else effective_60s_recorded_at
    end,
    effective_300s_at = case
      when effective_300s_at is null and v_before < 300 and v_after >= 300
        then greatest(v_window_start, v_now - make_interval(secs => (v_after - 300)))
      else effective_300s_at
    end,
    effective_300s_recorded_at = case
      when effective_300s_recorded_at is null and v_before < 300 and v_after >= 300 then v_now
      else effective_300s_recorded_at
    end,
    effective_600s_at = case
      when effective_600s_at is null and v_before < 600 and v_after >= 600
        then greatest(v_window_start, v_now - make_interval(secs => (v_after - 600)))
      else effective_600s_at
    end,
    effective_600s_recorded_at = case
      when effective_600s_recorded_at is null and v_before < 600 and v_after >= 600 then v_now
      else effective_600s_recorded_at
    end
  where id = v_row.id;

  return jsonb_build_object(
    'ok', true,
    'duplicate', false,
    'acceptedSeconds', v_accepted,
    'watchedSeconds', v_after
  );
end;
$$;

revoke all on function public.apply_watch_heartbeat(text, text, text, text, uuid, integer) from public;
grant execute on function public.apply_watch_heartbeat(text, text, text, text, uuid, integer) to service_role;
