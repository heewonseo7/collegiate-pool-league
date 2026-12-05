begin;
select plan(34);

insert into public.schools (name, short_name, slug)
values ('State University', 'State', 'state'), ('City College', 'City', 'city');

insert into public.players (first_name, last_name, slug)
values ('Ana', 'Lee', 'ana-lee'), ('Ben', 'Park', 'ben-park');

insert into public.school_memberships (player_id, school_id, joined_at)
select p.id, s.id, '2023-09-01'
from public.players p, public.schools s
where p.slug = 'ana-lee' and s.slug = 'state';

select throws_ok(
  $$insert into public.schools (name, short_name, slug) values ('State Tech', 'Tech', 'state')$$,
  '23505', null, 'school slugs are unique'
);
select throws_ok(
  $$insert into public.players (first_name, last_name, slug) values ('Ann', 'Lee', 'ana-lee')$$,
  '23505', null, 'player slugs are unique'
);

select throws_ok(
  $$insert into public.schools (name, short_name, slug) values ('X', 'X', 'State-U')$$,
  '23514', null, 'school slug rejects uppercase'
);
select throws_ok(
  $$insert into public.schools (name, short_name, slug) values ('X', 'X', 'state u')$$,
  '23514', null, 'school slug rejects spaces'
);
select throws_ok(
  $$insert into public.schools (name, short_name, slug) values ('X', 'X', 'state_u')$$,
  '23514', null, 'school slug rejects underscores'
);
select throws_ok(
  $$insert into public.schools (name, short_name, slug) values ('X', 'X', '-state')$$,
  '23514', null, 'school slug rejects a leading hyphen'
);
select throws_ok(
  $$insert into public.schools (name, short_name, slug) values ('X', 'X', 'state-')$$,
  '23514', null, 'school slug rejects a trailing hyphen'
);
select throws_ok(
  $$insert into public.schools (name, short_name, slug) values ('X', 'X', 'state--u')$$,
  '23514', null, 'school slug rejects consecutive hyphens'
);
select throws_ok(
  $$insert into public.schools (name, short_name, slug) values ('X', 'X', repeat('a', 81))$$,
  '23514', null, 'school slug rejects more than 80 characters'
);
select throws_ok(
  $$insert into public.players (first_name, last_name, slug) values ('X', 'Y', 'Ana Lee')$$,
  '23514', null, 'player slug uses the same format'
);
select lives_ok(
  $$insert into public.schools (name, short_name, slug) values ('State University 2', 'State 2', 'state-u-2')$$,
  'school slug accepts lowercase words and digits joined by single hyphens'
);

select throws_ok(
  $$insert into public.schools (name, short_name, slug) values ('   ', 'X', 'blank-name')$$,
  '23514', null, 'school name cannot be blank'
);
select throws_ok(
  $$insert into public.schools (name, short_name, slug) values ('X', E'\t', 'blank-short-name')$$,
  '23514', null, 'school short name cannot be only whitespace'
);
select throws_ok(
  $$insert into public.schools (name, short_name, slug) values (repeat('x', 121), 'X', 'long-name')$$,
  '23514', null, 'school name cannot exceed 120 characters'
);
select throws_ok(
  $$insert into public.schools (name, short_name, slug, logo_path) values ('X', 'X', 'blank-logo', '')$$,
  '23514', null, 'school logo path cannot be blank when present'
);
select throws_ok(
  $$insert into public.players (first_name, last_name, slug) values ('', 'Y', 'blank-first')$$,
  '23514', null, 'player first name cannot be empty'
);
select throws_ok(
  $$insert into public.players (first_name, last_name, slug) values ('X', ' ', 'blank-last')$$,
  '23514', null, 'player last name cannot be blank'
);
select throws_ok(
  $$insert into public.players (first_name, last_name, slug, photo_path) values ('X', 'Y', 'blank-photo', ' ')$$,
  '23514', null, 'player photo path cannot be blank when present'
);

select throws_ok(
  $$insert into public.players (first_name, last_name, slug, graduation_year) values ('X', 'Y', 'early', 1899)$$,
  '23514', null, 'graduation year cannot be before 1900'
);
select throws_ok(
  $$insert into public.players (first_name, last_name, slug, graduation_year) values ('X', 'Y', 'late', 2101)$$,
  '23514', null, 'graduation year cannot be after 2100'
);
select lives_ok(
  $$insert into public.players (first_name, last_name, slug, graduation_year) values ('X', 'Y', 'class-of-2027', 2027)$$,
  'graduation year accepts a year in range'
);

select throws_ok(
  $$insert into public.school_memberships (player_id, school_id, joined_at, left_at)
    select p.id, s.id, '2024-09-01', '2024-01-01'
    from public.players p, public.schools s where p.slug = 'ben-park' and s.slug = 'city'$$,
  '23514', null, 'membership cannot end before it starts'
);
select throws_ok(
  $$insert into public.school_memberships (player_id, school_id, joined_at, left_at)
    select p.id, s.id, '2024-09-01', '2024-09-01'
    from public.players p, public.schools s where p.slug = 'ben-park' and s.slug = 'city'$$,
  '23514', null, 'membership cannot end on the day it starts'
);

select throws_ok(
  $$insert into public.school_memberships (player_id, school_id, joined_at)
    select gen_random_uuid(), s.id, '2024-09-01' from public.schools s where s.slug = 'city'$$,
  '23503', null, 'membership requires an existing player'
);
select throws_ok(
  $$insert into public.school_memberships (player_id, school_id, joined_at)
    select p.id, gen_random_uuid(), '2024-09-01' from public.players p where p.slug = 'ben-park'$$,
  '23503', null, 'membership requires an existing school'
);
select throws_ok(
  $$delete from public.schools where slug = 'state'$$,
  '23503', null, 'a school with memberships cannot be deleted'
);
select throws_ok(
  $$delete from public.players where slug = 'ana-lee'$$,
  '23503', null, 'a player with memberships cannot be deleted'
);

select throws_ok(
  $$insert into public.school_memberships (player_id, school_id, joined_at)
    select p.id, s.id, '2024-09-01'
    from public.players p, public.schools s where p.slug = 'ana-lee' and s.slug = 'city'$$,
  '23P01', null, 'a player cannot have a second active membership'
);
select throws_ok(
  $$insert into public.school_memberships (player_id, school_id, joined_at, left_at)
    select p.id, s.id, '2024-01-01', '2024-06-01'
    from public.players p, public.schools s where p.slug = 'ana-lee' and s.slug = 'city'$$,
  '23P01', null, 'a past membership cannot overlap an active one'
);
select lives_ok(
  $$insert into public.school_memberships (player_id, school_id, joined_at, left_at)
    select p.id, s.id, '2021-09-01', '2023-09-01'
    from public.players p, public.schools s where p.slug = 'ana-lee' and s.slug = 'city'$$,
  'a membership may end on the day the next one starts'
);
select is(
  (select count(*) from public.school_memberships m
   join public.players p on p.id = m.player_id where p.slug = 'ana-lee'),
  2::bigint,
  'membership history is kept'
);

insert into public.schools (name, short_name, slug, updated_at)
values ('Old Name', 'Old', 'old-school', '2000-01-01');
update public.schools set name = 'New Name' where slug = 'old-school';
select is(
  (select updated_at from public.schools where slug = 'old-school'),
  now(),
  'updating a school sets updated_at'
);

insert into public.players (first_name, last_name, slug, updated_at)
values ('Old', 'Name', 'old-player', '2000-01-01');
update public.players set first_name = 'New' where slug = 'old-player';
select is(
  (select updated_at from public.players where slug = 'old-player'),
  now(),
  'updating a player sets updated_at'
);

insert into auth.users (id, email)
values ('44444444-4444-4444-4444-444444444444', 'departed@example.com');
insert into public.admins (user_id) values ('44444444-4444-4444-4444-444444444444');
delete from auth.users where id = '44444444-4444-4444-4444-444444444444';
select is_empty(
  $$select 1 from public.admins where user_id = '44444444-4444-4444-4444-444444444444'$$,
  'deleting an auth user removes their admin row'
);

select * from finish();
rollback;
