-- Public-read school logo bucket; admin-only mutations.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'school-logos',
  'school-logos',
  true,
  2097152,
  array['image/png', 'image/jpeg', 'image/webp']
);

create policy "Anyone can read school logos"
on storage.objects for select to anon, authenticated
using (bucket_id = 'school-logos');

create policy "Admins can upload school logos"
on storage.objects for insert to authenticated
with check (
  bucket_id = 'school-logos'
  and (select private.is_admin())
);

create policy "Admins can update school logos"
on storage.objects for update to authenticated
using (
  bucket_id = 'school-logos'
  and (select private.is_admin())
)
with check (
  bucket_id = 'school-logos'
  and (select private.is_admin())
);

create policy "Admins can delete school logos"
on storage.objects for delete to authenticated
using (
  bucket_id = 'school-logos'
  and (select private.is_admin())
);

-- Atomic membership assign / same-day transfer.
create function public.assign_player_school(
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
  set left_at = p_on
  where player_id = p_player_id
    and left_at is null;

  insert into public.school_memberships (player_id, school_id, joined_at)
  values (p_player_id, p_school_id, p_on);
end;
$$;

revoke all on function public.assign_player_school(uuid, uuid, date) from public, anon;
grant execute on function public.assign_player_school(uuid, uuid, date) to authenticated;
