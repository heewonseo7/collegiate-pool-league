create extension if not exists btree_gist with schema extensions;

create schema private;

create function private.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create table public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

create table public.schools (
  id uuid primary key default gen_random_uuid(),
  name text not null check (name ~ '\S' and char_length(name) <= 120),
  short_name text not null check (short_name ~ '\S' and char_length(short_name) <= 30),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) <= 80),
  logo_path text check (logo_path is null or (logo_path ~ '\S' and char_length(logo_path) <= 1024)),
  archived_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.players (
  id uuid primary key default gen_random_uuid(),
  first_name text not null check (first_name ~ '\S' and char_length(first_name) <= 60),
  last_name text not null check (last_name ~ '\S' and char_length(last_name) <= 60),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) <= 80),
  photo_path text check (photo_path is null or (photo_path ~ '\S' and char_length(photo_path) <= 1024)),
  graduation_year smallint check (graduation_year is null or graduation_year between 1900 and 2100),
  archived_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.school_memberships (
  id uuid primary key default gen_random_uuid(),
  player_id uuid not null references public.players (id) on delete restrict,
  school_id uuid not null references public.schools (id) on delete restrict,
  joined_at date not null,
  left_at date,
  constraint school_memberships_left_after_joined check (left_at is null or left_at > joined_at),
  constraint school_memberships_no_overlap exclude using gist (
    player_id with =,
    daterange(joined_at, left_at, '[)') with &&
  )
);

create index school_memberships_school_id_idx on public.school_memberships (school_id);

create trigger set_updated_at
before update on public.schools
for each row execute function private.set_updated_at();

create trigger set_updated_at
before update on public.players
for each row execute function private.set_updated_at();

create function private.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.admins where user_id = (select auth.uid())
  );
$$;

revoke execute on function private.is_admin() from public, anon;
grant execute on function private.is_admin() to authenticated;

alter table public.admins enable row level security;
alter table public.schools enable row level security;
alter table public.players enable row level security;
alter table public.school_memberships enable row level security;

revoke all on public.admins, public.schools, public.players, public.school_memberships
from anon, authenticated;

grant select on public.admins to authenticated;
grant select on public.schools, public.players, public.school_memberships to anon, authenticated;
grant insert, update on public.schools, public.players, public.school_memberships to authenticated;
grant delete on public.school_memberships to authenticated;

create policy "Users can read their own admin row"
on public.admins for select to authenticated
using (user_id = (select auth.uid()));

create policy "Anyone can read schools"
on public.schools for select to anon, authenticated
using (true);

create policy "Admins can insert schools"
on public.schools for insert to authenticated
with check ((select private.is_admin()));

create policy "Admins can update schools"
on public.schools for update to authenticated
using ((select private.is_admin()))
with check ((select private.is_admin()));

create policy "Anyone can read players"
on public.players for select to anon, authenticated
using (true);

create policy "Admins can insert players"
on public.players for insert to authenticated
with check ((select private.is_admin()));

create policy "Admins can update players"
on public.players for update to authenticated
using ((select private.is_admin()))
with check ((select private.is_admin()));

create policy "Anyone can read school memberships"
on public.school_memberships for select to anon, authenticated
using (true);

create policy "Admins can insert school memberships"
on public.school_memberships for insert to authenticated
with check ((select private.is_admin()));

create policy "Admins can update school memberships"
on public.school_memberships for update to authenticated
using ((select private.is_admin()))
with check ((select private.is_admin()));

create policy "Admins can delete school memberships"
on public.school_memberships for delete to authenticated
using ((select private.is_admin()));
