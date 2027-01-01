-- Gym Room cloud schema (PostgreSQL on Supabase)
--
-- Mirrors the app's five SQLite tables, with two additions:
--   1. Every row belongs to a user (user_id).
--   2. Row-level security lets people reach only their own rows.
--
-- Links between tables include user_id, so a row can never point to
-- another user's data.

create table public.exercises (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null check (length(trim(name)) > 0),
  category text,
  unit text not null,
  created_at timestamptz not null default now(),
  unique (id, user_id)
);

create table public.workout_plans (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null check (length(trim(name)) > 0),
  notes text,
  unique (id, user_id)
);

-- Deleting a plan or an exercise also removes it from plans.
create table public.plan_exercises (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  plan_id uuid not null,
  exercise_id uuid not null,
  target_sets integer check (target_sets > 0),
  target_reps integer check (target_reps > 0),
  order_index integer,
  foreign key (plan_id, user_id) references public.workout_plans (id, user_id) on delete cascade,
  foreign key (exercise_id, user_id) references public.exercises (id, user_id) on delete cascade
);

-- plan_id is empty for freestyle workouts. Deleting a plan keeps its past sessions.
create table public.sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  plan_id uuid,
  date date not null,
  duration_minutes integer check (duration_minutes >= 0),
  notes text,
  unique (id, user_id),
  foreign key (plan_id, user_id) references public.workout_plans (id, user_id) on delete set null (plan_id)
);

-- An exercise with logged sets can't be deleted on its own, so history never loses its exercise.
create table public.sets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  session_id uuid not null,
  exercise_id uuid not null,
  set_number integer not null check (set_number > 0),
  reps integer check (reps >= 0),
  weight numeric(7, 2) check (weight >= 0),
  is_pr boolean not null default false,
  foreign key (session_id, user_id) references public.sessions (id, user_id) on delete cascade,
  foreign key (exercise_id, user_id) references public.exercises (id, user_id)
);

-- Indexes for the lookups the app and the security rules make most often.
create index on public.exercises (user_id);
create index on public.workout_plans (user_id);
create index on public.plan_exercises (user_id);
create index on public.plan_exercises (plan_id);
create index on public.plan_exercises (exercise_id);
create index on public.sessions (user_id, date desc);
create index on public.sessions (plan_id);
create index on public.sets (user_id);
create index on public.sets (session_id);
create index on public.sets (exercise_id, weight);

-- Only signed-in users get access. Signed-out visitors (anon) get none.
revoke all on public.exercises, public.workout_plans, public.plan_exercises,
  public.sessions, public.sets from anon, authenticated;
grant select, insert, update, delete on public.exercises, public.workout_plans,
  public.plan_exercises, public.sessions, public.sets to authenticated;

alter table public.exercises enable row level security;
alter table public.workout_plans enable row level security;
alter table public.plan_exercises enable row level security;
alter table public.sessions enable row level security;
alter table public.sets enable row level security;

create policy "Users manage their own exercises" on public.exercises
  for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

create policy "Users manage their own plans" on public.workout_plans
  for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

create policy "Users manage their own plan exercises" on public.plan_exercises
  for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

create policy "Users manage their own sessions" on public.sessions
  for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

create policy "Users manage their own sets" on public.sets
  for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
