-- Typ_Academy_Cole — Supabase schema
-- Run this script in Supabase SQL Editor.
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  created_at timestamptz not null default now()
);
create table if not exists public.progress (
  user_id uuid primary key references auth.users(id) on delete cascade,
  completed_lessons integer[] not null default '{}',
  attempts integer not null default 0,
  errors integer not null default 0,
  best_wpm integer not null default 0,
  games integer not null default 0,
  words_typed integer not null default 0,
  best_accuracy integer not null default 0,
  updated_at timestamptz not null default now()
);
alter table public.profiles enable row level security;
alter table public.progress enable row level security;
drop policy if exists "Users read own profile" on public.profiles;
create policy "Users read own profile" on public.profiles for select to authenticated using ((select auth.uid()) = id);
drop policy if exists "Users insert own profile" on public.profiles;
create policy "Users insert own profile" on public.profiles for insert to authenticated with check ((select auth.uid()) = id);
drop policy if exists "Users update own profile" on public.profiles;
create policy "Users update own profile" on public.profiles for update to authenticated using ((select auth.uid()) = id) to authenticated with check ((select auth.uid()) = id);
drop policy if exists "Users read own progress" on public.progress;
create policy "Users read own progress" on public.progress for select to authenticated using ((select auth.uid()) = user_id);
drop policy if exists "Users insert own progress" on public.progress;
create policy "Users insert own progress" on public.progress for insert to authenticated with check ((select auth.uid()) = user_id);
drop policy if exists "Users update own progress" on public.progress;
create policy "Users update own progress" on public.progress for update to authenticated using ((select auth.uid()) = user_id) to authenticated with check ((select auth.uid()) = user_id);
-- Grant only the table operations required by signed-in users; RLS limits each row to its owner.
grant usage on schema public to authenticated;
grant select, insert, update on table public.profiles to authenticated;
grant select, insert, update on table public.progress to authenticated;
grant select on table public.typing_streaks to authenticated;
revoke all on table public.lesson_participants from anon, authenticated;

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'display_name', split_part(new.email, '@', 1)));
  insert into public.progress (user_id) values (new.id);
  return new;
end;
$$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
for each row execute procedure public.handle_new_user();
-- Trigger functions are invoked by PostgreSQL's trigger mechanism, not via the Data API.
revoke all on function public.handle_new_user() from public, anon, authenticated;


-- Registreer elke gebruiker maximaal één keer zodra die een typeles start.
create table if not exists public.lesson_participants (
  user_id uuid primary key references auth.users(id) on delete cascade,
  first_lesson_started_at timestamptz not null default now()
);
alter table public.lesson_participants enable row level security;
-- Geen directe lees- of schrijfrechten voor bezoekers. Alleen onderstaande RPC-functies.

create or replace function public.record_lesson_participant()
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null then
    raise exception 'Je moet ingelogd zijn om een typeles te starten.';
  end if;
  insert into public.lesson_participants (user_id)
  values (auth.uid())
  on conflict (user_id) do nothing;
end;
$$;

create or replace function public.get_lesson_participant_count()
returns integer
language plpgsql
security definer
set search_path = ''
as $$
begin
  if lower(coalesce(auth.jwt() ->> 'email', '')) <> 'ferrecole9040@gmail.com' then
    raise exception 'Geen toegang tot het beheerdersoverzicht.';
  end if;
  return (select count(*)::integer from public.lesson_participants);
end;
$$;

revoke all on function public.record_lesson_participant() from public, anon;
grant execute on function public.record_lesson_participant() to authenticated;
revoke all on function public.get_lesson_participant_count() from public, anon;
grant execute on function public.get_lesson_participant_count() to authenticated;


-- Dagelijkse typestreaks en streakbevriezers.
create table if not exists public.typing_streaks (
  user_id uuid primary key references auth.users(id) on delete cascade,
  streak_count integer not null default 0 check (streak_count >= 0),
  last_lesson_date date,
  freeze_count integer not null default 0 check (freeze_count >= 0),
  updated_at timestamptz not null default now()
);
alter table public.typing_streaks enable row level security;
drop policy if exists "Users read own typing streak" on public.typing_streaks;
create policy "Users read own typing streak" on public.typing_streaks
  for select to authenticated using ((select auth.uid()) = user_id);

create or replace function public.record_typing_lesson()
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
  v_today date := (now() at time zone 'Europe/Brussels')::date;
  v_streak integer;
  v_last date;
  v_freezes integer;
  v_used boolean := false;
  v_earned boolean := false;
begin
  if v_user_id is null then
    raise exception 'Je moet ingelogd zijn om een typeles te starten.';
  end if;

  insert into public.typing_streaks (user_id)
  values (v_user_id)
  on conflict (user_id) do nothing;

  select streak_count, last_lesson_date, freeze_count
    into v_streak, v_last, v_freezes
    from public.typing_streaks
    where user_id = v_user_id
    for update;

  if v_last is null then
    v_streak := 1;
  elsif v_last = v_today then
    null; -- Meer lessen op dezelfde dag leveren geen extra streakdag op.
  elsif v_last = v_today - 1 then
    v_streak := v_streak + 1;
  elsif v_last = v_today - 2 and v_freezes > 0 then
    v_streak := v_streak + 1;
    v_freezes := v_freezes - 1;
    v_used := true;
  else
    v_streak := 1;
  end if;

  if v_last is distinct from v_today and v_streak > 0 and mod(v_streak, 3) = 0 then
    v_freezes := v_freezes + 1;
    v_earned := true;
  end if;

  update public.typing_streaks
    set streak_count = v_streak,
        last_lesson_date = v_today,
        freeze_count = v_freezes,
        updated_at = now()
    where user_id = v_user_id;

  return jsonb_build_object(
    'streak_count', v_streak,
    'freeze_count', v_freezes,
    'freeze_used', v_used,
    'freeze_earned', v_earned
  );
end;
$$;

revoke all on function public.record_typing_lesson() from public, anon;
grant execute on function public.record_typing_lesson() to authenticated;
