-- A membership that already started on p_on cannot be closed that day:
-- left_at must be after joined_at. Replace that row instead of ending it.
create or replace function public.assign_player_school(
  p_player_id uuid,
  p_school_id uuid,
  p_on date
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not (select private.is_admin()) then
    raise exception 'not allowed' using errcode = '42501';
  end if;

  if not exists (select 1 from public.players where id = p_player_id) then
    raise exception 'player not found' using errcode = 'P0002';
  end if;

  if not exists (select 1 from public.schools where id = p_school_id) then
    raise exception 'school not found' using errcode = 'P0002';
  end if;

  update public.school_memberships
  set school_id = p_school_id
  where player_id = p_player_id
    and left_at is null
    and joined_at = p_on;

  if found then
    return;
  end if;

  update public.school_memberships
  set left_at = p_on
  where player_id = p_player_id
    and left_at is null;

  insert into public.school_memberships (player_id, school_id, joined_at)
  values (p_player_id, p_school_id, p_on);
end;
$$;
