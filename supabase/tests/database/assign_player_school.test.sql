begin;
select plan(12);

insert into auth.users (id, email) values
  ('11111111-1111-1111-1111-111111111111', 'admin@example.com'),
  ('33333333-3333-3333-3333-333333333333', 'member@example.com');

insert into public.admins (user_id) values
  ('11111111-1111-1111-1111-111111111111');

insert into public.schools (name, short_name, slug) values
  ('State University', 'State', 'state'),
  ('City College', 'City', 'city');

insert into public.players (first_name, last_name, slug)
values ('Ana', 'Lee', 'ana-lee');

select isnt_empty(
  $$select 1 from storage.buckets where id = 'school-logos'$$,
  'school-logos bucket exists'
);

select is(
  (select public from storage.buckets where id = 'school-logos'),
  true,
  'school-logos bucket is public'
);

set local role authenticated;
set local request.jwt.claims to '{"sub": "33333333-3333-3333-3333-333333333333", "role": "authenticated"}';

select throws_ok(
  $$select public.assign_player_school(
      (select id from public.players where slug = 'ana-lee'),
      (select id from public.schools where slug = 'state'),
      '2024-09-01'
    )$$,
  '42501', null, 'a non-admin cannot assign a school'
);

set local request.jwt.claims to '{"sub": "11111111-1111-1111-1111-111111111111", "role": "authenticated"}';

select lives_ok(
  $$select public.assign_player_school(
      (select id from public.players where slug = 'ana-lee'),
      (select id from public.schools where slug = 'state'),
      '2023-09-01'
    )$$,
  'an admin can assign an initial school'
);

select is(
  (select s.slug
   from public.school_memberships m
   join public.players p on p.id = m.player_id
   join public.schools s on s.id = m.school_id
   where p.slug = 'ana-lee' and m.left_at is null),
  'state',
  'initial assignment is active at state'
);

select lives_ok(
  $$select public.assign_player_school(
      (select id from public.players where slug = 'ana-lee'),
      (select id from public.schools where slug = 'city'),
      '2024-09-01'
    )$$,
  'an admin can transfer a player on one day'
);

select is(
  (select count(*)::int
   from public.school_memberships m
   join public.players p on p.id = m.player_id
   where p.slug = 'ana-lee'),
  2,
  'transfer keeps membership history'
);

select is(
  (select s.slug
   from public.school_memberships m
   join public.players p on p.id = m.player_id
   join public.schools s on s.id = m.school_id
   where p.slug = 'ana-lee' and m.left_at is null),
  'city',
  'transfer leaves city as the active school'
);

insert into public.players (first_name, last_name, slug)
values ('Bea', 'Cho', 'bea-cho');

select lives_ok(
  $$select public.assign_player_school(
      (select id from public.players where slug = 'bea-cho'),
      (select id from public.schools where slug = 'state'),
      '2024-09-01'
    )$$,
  'an admin can assign a school on a given day'
);

select lives_ok(
  $$select public.assign_player_school(
      (select id from public.players where slug = 'bea-cho'),
      (select id from public.schools where slug = 'city'),
      '2024-09-01'
    )$$,
  'an admin can reassign a player whose membership started that day'
);

select is(
  (select count(*)::int
   from public.school_memberships m
   join public.players p on p.id = m.player_id
   where p.slug = 'bea-cho'),
  1,
  'same-day reassignment replaces the open membership'
);

select is(
  (select s.slug
   from public.school_memberships m
   join public.players p on p.id = m.player_id
   join public.schools s on s.id = m.school_id
   where p.slug = 'bea-cho' and m.left_at is null),
  'city',
  'same-day reassignment leaves city active'
);

select * from finish();
rollback;
