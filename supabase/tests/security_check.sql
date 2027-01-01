-- Checks that one user can't read, change or link to another user's rows.
-- Run it in the Supabase SQL editor. It uses two made-up users and ends with
-- a rollback, so nothing is saved. Any failed check stops with an error.
begin;

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-00000000000a', 'user-a@example.com'),
  ('00000000-0000-0000-0000-00000000000b', 'user-b@example.com');

set local role authenticated;

-- User A logs a workout.
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-00000000000a","role":"authenticated"}', true);
insert into public.exercises (id, name, unit) values ('10000000-0000-0000-0000-000000000001', 'Squat', 'lbs');
insert into public.sessions (id, date) values ('20000000-0000-0000-0000-000000000001', '2027-01-01');
insert into public.sets (session_id, exercise_id, set_number, reps, weight)
  values ('20000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000001', 1, 8, 185);

do $$ begin
  assert (select count(*) from public.sets) = 1, 'User A should see their own set';
  begin
    delete from public.exercises;
    raise exception 'FAILED: deleted an exercise that has logged sets';
  exception when foreign_key_violation then null;
  end;
end $$;

-- User B tries to reach User A's data.
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-00000000000b","role":"authenticated"}', true);
do $$
declare changed integer;
begin
  assert (select count(*) from public.exercises) = 0, 'User B can read exercises';
  assert (select count(*) from public.sessions) = 0, 'User B can read sessions';
  assert (select count(*) from public.sets) = 0, 'User B can read sets';

  update public.exercises set name = 'Changed';
  get diagnostics changed = row_count;
  assert changed = 0, 'User B changed an exercise';

  begin
    insert into public.exercises (user_id, name, unit)
      values ('00000000-0000-0000-0000-00000000000a', 'Fake', 'lbs');
    raise exception 'FAILED: User B created a row owned by User A';
  exception when insufficient_privilege then null;
  end;

  begin
    insert into public.sets (session_id, exercise_id, set_number)
      values ('20000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000001', 1);
    raise exception 'FAILED: User B linked to User A''s workout';
  exception when foreign_key_violation then null;
  end;
end $$;

select 'All security checks passed' as result;

rollback;
