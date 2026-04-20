-- ============================================================================
-- Workout Tracker — database schema
-- Kør hele denne fil i Supabase SQL Editor (New query → paste → Run).
-- Sikker at re-køre: alle CREATEs bruger IF NOT EXISTS.
-- ============================================================================

create extension if not exists "uuid-ossp";

-- ============================================================================
-- EXERCISES
-- System catalog (fra free-exercise-db) + brugerdefinerede
-- ============================================================================
create table if not exists exercises (
  id                 text primary key,           -- slug, fx 'bench_press_barbell'
  name_en            text not null,
  name_da            text,
  category           text,                       -- 'strength' | 'crossfit' | 'cardio' | 'stretching' | 'plyometrics' | 'olympic_weightlifting' | 'powerlifting' | 'strongman'
  force              text,                       -- 'push' | 'pull' | 'static'
  level              text,                       -- 'beginner' | 'intermediate' | 'expert'
  mechanic           text,                       -- 'compound' | 'isolation'
  equipment          text,                       -- 'barbell' | 'dumbbell' | 'body_only' | ...
  primary_muscles    text[] default '{}',
  secondary_muscles  text[] default '{}',
  movement_pattern   text,                       -- 'squat' | 'hinge' | 'push_h' | 'push_v' | 'pull_h' | 'pull_v' | 'carry' | 'gait' | 'rotation' | 'skill'
  instructions       text[] default '{}',
  media_urls         text[] default '{}',
  is_unilateral      boolean default false,
  is_system          boolean default true,
  created_by         uuid references auth.users(id) on delete set null,
  created_at         timestamptz default now()
);

create index if not exists exercises_category_idx      on exercises(category);
create index if not exists exercises_equipment_idx     on exercises(equipment);
create index if not exists exercises_movement_idx      on exercises(movement_pattern);
create index if not exists exercises_primary_gin       on exercises using gin(primary_muscles);

-- ============================================================================
-- USER EQUIPMENT (til plate calculator)
-- ============================================================================
create table if not exists user_equipment (
  user_id        uuid primary key references auth.users(id) on delete cascade,
  bars           jsonb default '[{"name":"Olympic 20 kg","weight":20},{"name":"Kort 15 kg","weight":15}]'::jsonb,
  plates         jsonb default '[25,20,15,10,5,2.5,1.25]'::jsonb,  -- kg, antages man har et par
  default_unit   text default 'kg',              -- 'kg' | 'lb'
  updated_at     timestamptz default now()
);

-- ============================================================================
-- ROUTINES (gemte skabeloner som "Lower", "Push")
-- ============================================================================
create table if not exists routines (
  id           uuid primary key default uuid_generate_v4(),
  user_id      uuid not null references auth.users(id) on delete cascade,
  name         text not null,
  notes        text,
  created_at   timestamptz default now(),
  updated_at   timestamptz default now()
);

create index if not exists routines_user_idx on routines(user_id);

create table if not exists routine_exercises (
  id             uuid primary key default uuid_generate_v4(),
  routine_id     uuid not null references routines(id) on delete cascade,
  exercise_id    text not null references exercises(id),
  order_index    int  not null,
  default_sets   int  default 3,
  rest_seconds   int  default 120,
  notes          text
);

create index if not exists routine_exercises_routine_idx on routine_exercises(routine_id);

-- ============================================================================
-- WORKOUTS (faktiske træningspas)
-- ============================================================================
create table if not exists workouts (
  id           uuid primary key default uuid_generate_v4(),
  user_id      uuid not null references auth.users(id) on delete cascade,
  routine_id   uuid references routines(id) on delete set null,
  name         text,
  started_at   timestamptz not null default now(),
  ended_at     timestamptz,                       -- null = igangværende
  notes        text,
  created_at   timestamptz default now()
);

create index if not exists workouts_user_started_idx on workouts(user_id, started_at desc);

create table if not exists workout_exercises (
  id             uuid primary key default uuid_generate_v4(),
  workout_id     uuid not null references workouts(id) on delete cascade,
  exercise_id    text not null references exercises(id),
  order_index    int  not null,
  notes          text
);

create index if not exists workout_exercises_workout_idx on workout_exercises(workout_id);

create table if not exists sets (
  id                     uuid primary key default uuid_generate_v4(),
  workout_exercise_id    uuid not null references workout_exercises(id) on delete cascade,
  set_index              int  not null,
  type                   text default 'working',  -- 'warmup' | 'working' | 'drop' | 'failure' | 'amrap'
  weight_kg              numeric(6,2),
  reps                   int,
  rpe                    numeric(3,1),            -- 1.0 - 10.0
  completed_at           timestamptz,
  rest_seconds           int                      -- faktisk taget pause efter dette sæt
);

create index if not exists sets_workout_exercise_idx on sets(workout_exercise_id);

-- ============================================================================
-- WODS (system seed + custom)
-- ============================================================================
create table if not exists wods (
  id                 uuid primary key default uuid_generate_v4(),
  name               text not null,
  type               text not null,               -- 'for_time' | 'amrap' | 'emom' | 'tabata' | 'chipper' | 'strength' | 'interval'
  time_cap_seconds   int,
  rounds             int,                         -- for rounds-baseret for_time
  description        text,
  movements          jsonb not null,              -- se format-doc nedenfor
  category           text,                        -- 'girls' | 'hero' | 'open' | 'benchmark' | 'custom'
  is_system          boolean default false,
  created_by         uuid references auth.users(id) on delete set null,
  created_at         timestamptz default now()
);
-- movements format eksempel:
-- [
--   {"name":"Thrusters","reps":21,"weight_rx_m":43,"weight_rx_f":29,"exercise_id":"thruster"},
--   {"name":"Pull-ups","reps":21,"exercise_id":"pullups"}
-- ]

create index if not exists wods_category_idx  on wods(category);
create index if not exists wods_is_system_idx on wods(is_system);

create table if not exists wod_attempts (
  id               uuid primary key default uuid_generate_v4(),
  user_id          uuid not null references auth.users(id) on delete cascade,
  wod_id           uuid not null references wods(id) on delete cascade,
  performed_at     timestamptz not null default now(),
  result_seconds   int,                            -- for for_time
  result_rounds    int,                            -- for amrap
  result_reps      int,                            -- delvise reps i sidste runde (amrap)
  weight_kg        numeric(6,2),
  rx               boolean default true,
  scaling_notes    text,
  notes            text
);

create index if not exists wod_attempts_user_idx on wod_attempts(user_id, performed_at desc);
create index if not exists wod_attempts_wod_idx  on wod_attempts(wod_id);

create table if not exists favorite_wods (
  user_id      uuid references auth.users(id) on delete cascade,
  wod_id       uuid references wods(id) on delete cascade,
  created_at   timestamptz default now(),
  primary key (user_id, wod_id)
);

-- ============================================================================
-- ROW LEVEL SECURITY (RLS)
-- Hver bruger kan kun se/ændre sine egne data.
-- Exercises og system-WODs er læsbare af alle autentificerede.
-- ============================================================================

alter table exercises          enable row level security;
alter table user_equipment     enable row level security;
alter table routines           enable row level security;
alter table routine_exercises  enable row level security;
alter table workouts           enable row level security;
alter table workout_exercises  enable row level security;
alter table sets               enable row level security;
alter table wods               enable row level security;
alter table wod_attempts       enable row level security;
alter table favorite_wods      enable row level security;

-- ---- Exercises: alle kan læse, brugere kan lave egne custom ----
drop policy if exists "exercises readable by all" on exercises;
create policy "exercises readable by all"
  on exercises for select using (true);

drop policy if exists "users insert own exercises" on exercises;
create policy "users insert own exercises"
  on exercises for insert
  with check (auth.uid() = created_by and is_system = false);

drop policy if exists "users update own exercises" on exercises;
create policy "users update own exercises"
  on exercises for update
  using (auth.uid() = created_by and is_system = false);

drop policy if exists "users delete own exercises" on exercises;
create policy "users delete own exercises"
  on exercises for delete
  using (auth.uid() = created_by and is_system = false);

-- ---- User equipment ----
drop policy if exists "own equipment" on user_equipment;
create policy "own equipment"
  on user_equipment for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ---- Routines ----
drop policy if exists "own routines" on routines;
create policy "own routines"
  on routines for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "own routine_exercises" on routine_exercises;
create policy "own routine_exercises"
  on routine_exercises for all
  using (exists (
    select 1 from routines r
    where r.id = routine_exercises.routine_id and r.user_id = auth.uid()
  ))
  with check (exists (
    select 1 from routines r
    where r.id = routine_exercises.routine_id and r.user_id = auth.uid()
  ));

-- ---- Workouts ----
drop policy if exists "own workouts" on workouts;
create policy "own workouts"
  on workouts for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "own workout_exercises" on workout_exercises;
create policy "own workout_exercises"
  on workout_exercises for all
  using (exists (
    select 1 from workouts w
    where w.id = workout_exercises.workout_id and w.user_id = auth.uid()
  ))
  with check (exists (
    select 1 from workouts w
    where w.id = workout_exercises.workout_id and w.user_id = auth.uid()
  ));

drop policy if exists "own sets" on sets;
create policy "own sets"
  on sets for all
  using (exists (
    select 1 from workout_exercises we
    join workouts w on w.id = we.workout_id
    where we.id = sets.workout_exercise_id and w.user_id = auth.uid()
  ))
  with check (exists (
    select 1 from workout_exercises we
    join workouts w on w.id = we.workout_id
    where we.id = sets.workout_exercise_id and w.user_id = auth.uid()
  ));

-- ---- WODs: system læsbare af alle, custom kun af ejer ----
drop policy if exists "system wods readable" on wods;
create policy "system wods readable"
  on wods for select using (is_system = true or auth.uid() = created_by);

drop policy if exists "users insert own wods" on wods;
create policy "users insert own wods"
  on wods for insert
  with check (auth.uid() = created_by and is_system = false);

drop policy if exists "users update own wods" on wods;
create policy "users update own wods"
  on wods for update
  using (auth.uid() = created_by and is_system = false);

drop policy if exists "users delete own wods" on wods;
create policy "users delete own wods"
  on wods for delete
  using (auth.uid() = created_by and is_system = false);

-- ---- WOD attempts ----
drop policy if exists "own wod_attempts" on wod_attempts;
create policy "own wod_attempts"
  on wod_attempts for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ---- Favorite WODs ----
drop policy if exists "own favorite_wods" on favorite_wods;
create policy "own favorite_wods"
  on favorite_wods for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ============================================================================
-- TRIGGER: auto-opret user_equipment ved ny bruger
-- Sikrer at plate calculator har et default-setup fra første login.
-- ============================================================================
create or replace function create_default_user_equipment()
returns trigger as $$
begin
  insert into user_equipment (user_id) values (new.id)
  on conflict (user_id) do nothing;
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function create_default_user_equipment();

-- ============================================================================
-- FÆRDIG
-- Du skulle gerne se "Success. No rows returned" nu.
-- Næste skridt: Fase 2 importerer free-exercise-db til exercises-tabellen.
-- ============================================================================
