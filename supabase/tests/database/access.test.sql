begin;
select plan(43);

insert into auth.users (id, email) values
  ('11111111-1111-1111-1111-111111111111', 'admin@example.com'),
  ('22222222-2222-2222-2222-222222222222', 'other-admin@example.com'),
  ('33333333-3333-3333-3333-333333333333', 'member@example.com');

insert into public.admins (user_id) values
  ('11111111-1111-1111-1111-111111111111'),
  ('22222222-2222-2222-2222-222222222222');

insert into public.schools (name, short_name, slug, archived_at) values
  ('State University', 'State', 'state', null),
  ('Old Tech', 'Old Tech', 'old-tech', '2020-06-01');

insert into public.players (first_name, last_name, slug)
values ('Ana', 'Lee', 'ana-lee');

insert into public.school_memberships (player_id, school_id, joined_at)
select p.id, s.id, '2023-09-01'
from public.players p, public.schools s
where p.slug = 'ana-lee' and s.slug = 'state';

set local role anon;

select results_eq(
  $$select slug from public.schools where slug in ('state', 'old-tech') order by slug$$,
  array['old-tech', 'state'],
  'anon can read schools, archived ones included'
);
select isnt_empty(
  $$select 1 from public.players where slug = 'ana-lee'$$,
  'anon can read players'
);
select isnt_empty(
  $$select 1 from public.school_memberships m join public.players p on p.id = m.player_id where p.slug = 'ana-lee'$$,
  'anon can read school memberships'
);
select throws_ok(
  $$select * from public.admins$$,
  '42501', null, 'anon cannot read admins'
);
select throws_ok(
  $$insert into public.schools (name, short_name, slug) values ('X', 'X', 'anon-school')$$,
  '42501', null, 'anon cannot insert schools'
);
select throws_ok(
  $$update public.schools set name = 'X' where slug = 'state'$$,
  '42501', null, 'anon cannot update schools'
);
select throws_ok(
  $$delete from public.schools where slug = 'old-tech'$$,
  '42501', null, 'anon cannot delete schools'
);
select throws_ok(
  $$insert into public.players (first_name, last_name, slug) values ('X', 'Y', 'anon-player')$$,
  '42501', null, 'anon cannot insert players'
);
select throws_ok(
  $$update public.players set first_name = 'X' where slug = 'ana-lee'$$,
  '42501', null, 'anon cannot update players'
);
select throws_ok(
  $$delete from public.players where slug = 'ana-lee'$$,
  '42501', null, 'anon cannot delete players'
);
select throws_ok(
  $$insert into public.school_memberships (player_id, school_id, joined_at)
    select p.id, s.id, '2019-09-01' from public.players p, public.schools s
    where p.slug = 'ana-lee' and s.slug = 'old-tech'$$,
  '42501', null, 'anon cannot insert school memberships'
);
select throws_ok(
  $$update public.school_memberships set left_at = '2024-06-01'$$,
  '42501', null, 'anon cannot update school memberships'
);
select throws_ok(
  $$delete from public.school_memberships$$,
  '42501', null, 'anon cannot delete school memberships'
);
select throws_ok(
  $$insert into public.admins (user_id) values ('33333333-3333-3333-3333-333333333333')$$,
  '42501', null, 'anon cannot insert admins'
);
select throws_ok(
  $$select private.is_admin()$$,
  '42501', null, 'anon cannot call private.is_admin'
);

reset role;
set local role authenticated;
set local request.jwt.claims to '{"sub": "33333333-3333-3333-3333-333333333333", "role": "authenticated"}';

select isnt_empty(
  $$select 1 from public.schools where slug = 'state'$$,
  'a signed-in user can read schools'
);
select isnt_empty(
  $$select 1 from public.players where slug = 'ana-lee'$$,
  'a signed-in user can read players'
);
select isnt_empty(
  $$select 1 from public.school_memberships m join public.players p on p.id = m.player_id where p.slug = 'ana-lee'$$,
  'a signed-in user can read school memberships'
);
select throws_ok(
  $$insert into public.schools (name, short_name, slug) values ('X', 'X', 'member-school')$$,
  '42501', null, 'a non-admin cannot insert schools'
);
select throws_ok(
  $$insert into public.players (first_name, last_name, slug) values ('X', 'Y', 'member-player')$$,
  '42501', null, 'a non-admin cannot insert players'
);
select throws_ok(
  $$insert into public.school_memberships (player_id, school_id, joined_at)
    select p.id, s.id, '2019-09-01' from public.players p, public.schools s
    where p.slug = 'ana-lee' and s.slug = 'old-tech'$$,
  '42501', null, 'a non-admin cannot insert school memberships'
);

update public.schools set name = 'Changed' where slug = 'state';
update public.players set first_name = 'Changed' where slug = 'ana-lee';
update public.school_memberships set left_at = '2024-06-01';
delete from public.school_memberships;

select is(
  (select name from public.schools where slug = 'state'),
  'State University',
  'a non-admin cannot update schools'
);
select is(
  (select first_name from public.players where slug = 'ana-lee'),
  'Ana',
  'a non-admin cannot update players'
);
select is(
  (select left_at from public.school_memberships),
  null::date,
  'a non-admin cannot update school memberships'
);
select isnt_empty(
  $$select 1 from public.school_memberships$$,
  'a non-admin cannot delete school memberships'
);
select throws_ok(
  $$delete from public.schools where slug = 'old-tech'$$,
  '42501', null, 'a non-admin cannot delete schools'
);
select throws_ok(
  $$delete from public.players where slug = 'ana-lee'$$,
  '42501', null, 'a non-admin cannot delete players'
);
select is_empty(
  $$select * from public.admins$$,
  'a non-admin cannot see admin rows'
);
select throws_ok(
  $$insert into public.admins (user_id) values ('33333333-3333-3333-3333-333333333333')$$,
  '42501', null, 'a non-admin cannot make themselves an admin'
);

set local request.jwt.claims to '{"sub": "11111111-1111-1111-1111-111111111111", "role": "authenticated"}';

select lives_ok(
  $$insert into public.schools (name, short_name, slug) values ('City College', 'City', 'city')$$,
  'an admin can insert schools'
);
select lives_ok(
  $$insert into public.players (first_name, last_name, slug) values ('Ben', 'Park', 'ben-park')$$,
  'an admin can insert players'
);
select lives_ok(
  $$insert into public.school_memberships (player_id, school_id, joined_at)
    select p.id, s.id, '2024-09-01' from public.players p, public.schools s
    where p.slug = 'ben-park' and s.slug = 'city'$$,
  'an admin can insert school memberships'
);

update public.schools set name = 'State U' where slug = 'state';
update public.players set first_name = 'Anna' where slug = 'ana-lee';
update public.school_memberships m set left_at = '2024-06-01'
from public.players p
where p.id = m.player_id and p.slug = 'ana-lee';

select is(
  (select name from public.schools where slug = 'state'),
  'State U',
  'an admin can update schools'
);
select is(
  (select first_name from public.players where slug = 'ana-lee'),
  'Anna',
  'an admin can update players'
);
select is(
  (select m.left_at from public.school_memberships m
   join public.players p on p.id = m.player_id where p.slug = 'ana-lee'),
  '2024-06-01'::date,
  'an admin can update school memberships'
);

delete from public.school_memberships m
using public.players p
where p.id = m.player_id and p.slug = 'ana-lee';

select is_empty(
  $$select 1 from public.school_memberships m join public.players p on p.id = m.player_id where p.slug = 'ana-lee'$$,
  'an admin can delete school memberships'
);
select throws_ok(
  $$delete from public.schools where slug = 'old-tech'$$,
  '42501', null, 'an admin cannot delete schools'
);
select throws_ok(
  $$delete from public.players where slug = 'ana-lee'$$,
  '42501', null, 'an admin cannot delete players'
);
select results_eq(
  $$select user_id from public.admins$$,
  array['11111111-1111-1111-1111-111111111111'::uuid],
  'an admin sees only their own admin row'
);
select throws_ok(
  $$insert into public.admins (user_id) values ('33333333-3333-3333-3333-333333333333')$$,
  '42501', null, 'an admin cannot grant admin to another user'
);
select throws_ok(
  $$update public.admins set user_id = '33333333-3333-3333-3333-333333333333'$$,
  '42501', null, 'an admin cannot reassign an admin row'
);
select throws_ok(
  $$delete from public.admins$$,
  '42501', null, 'an admin cannot delete admin rows'
);

reset role;

select results_eq(
  $$select user_id from public.admins order by user_id$$,
  array['11111111-1111-1111-1111-111111111111'::uuid, '22222222-2222-2222-2222-222222222222'::uuid],
  'admin rows are unchanged after all attempts'
);

select * from finish();
rollback;
