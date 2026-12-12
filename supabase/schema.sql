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
create policy "Users read own profile" on public.profiles for select using (auth.uid() = id);
drop policy if exists "Users insert own profile" on public.profiles;
create policy "Users insert own profile" on public.profiles for insert with check (auth.uid() = id);
drop policy if exists "Users update own profile" on public.profiles;
create policy "Users update own profile" on public.profiles for update using (auth.uid() = id) with check (auth.uid() = id);
drop policy if exists "Users read own progress" on public.progress;
create policy "Users read own progress" on public.progress for select using (auth.uid() = user_id);
drop policy if exists "Users insert own progress" on public.progress;
create policy "Users insert own progress" on public.progress for insert with check (auth.uid() = user_id);
drop policy if exists "Users update own progress" on public.progress;
create policy "Users update own progress" on public.progress for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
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
