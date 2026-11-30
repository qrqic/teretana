-- Teretana: shema baze. Pokreni jednom u Supabase SQL Editoru.
-- Svaki red pripada prijavljenom korisniku (auth.uid()); Row Level Security ne dopušta pristup tuđim podacima.

create table if not exists public.workouts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  date date not null,
  day_key text not null,
  phase text,
  week int,
  started_at timestamptz,
  finished_at timestamptz,
  duration_sec int,
  status text not null default 'in_progress' check (status in ('in_progress', 'finished')),
  manual boolean not null default false,
  planned_sets int not null default 0,
  done_sets int not null default 0,
  current_step int not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists workouts_user_date on public.workouts (user_id, date);

create table if not exists public.set_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  workout_id uuid not null references public.workouts (id) on delete cascade,
  exercise_id text not null,
  exercise_order int,
  set_index int not null,
  target_min int,
  target_max int,
  target_sec int,
  weight_kg numeric(6, 2),
  reps int,
  seconds int,
  skipped boolean not null default false,
  logged_at timestamptz not null default now(),
  unique (workout_id, exercise_id, set_index)
);

create index if not exists set_logs_user_exercise on public.set_logs (user_id, exercise_id, logged_at desc);

create table if not exists public.checklist_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  workout_id uuid not null references public.workouts (id) on delete cascade,
  block text not null,
  item_id text not null,
  done boolean not null default true,
  unique (workout_id, block, item_id)
);

-- Za drugu verziju: dani kad ne možeš i nadoknade.
create table if not exists public.day_overrides (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  date date not null,
  kind text not null check (kind in ('unavailable', 'makeup')),
  day_key text,
  note text,
  created_at timestamptz not null default now(),
  unique (user_id, date)
);

alter table public.workouts enable row level security;
alter table public.set_logs enable row level security;
alter table public.checklist_logs enable row level security;
alter table public.day_overrides enable row level security;

do $$
declare t text;
begin
  foreach t in array array['workouts', 'set_logs', 'checklist_logs', 'day_overrides'] loop
    execute format('drop policy if exists "own rows" on public.%I', t);
    execute format(
      'create policy "own rows" on public.%I for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid())',
      t
    );
  end loop;
end $$;
