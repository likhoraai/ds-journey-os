-- DS Journey OS — Migration 002: curriculum structure (shared templates, read-only for users)
-- Curriculum tracks / courses / lessons are UNIVERSAL structure, shared across
-- users. Progress, notes, tasks and records are always user-specific (see 001).
-- Seed data lives in supabase/seed.sql (generated from src/data/curriculum.ts)
-- so the app and the database always agree. No fake user progress is seeded.

create table if not exists public.curriculum_tracks (
  id text primary key,
  label text not null,
  title text not null,
  description text not null default '',
  priority int not null default 3 check (priority between 1 and 6),
  created_at timestamptz not null default now()
);

create table if not exists public.courses (
  id text primary key,
  track_id text not null references public.curriculum_tracks (id) on delete cascade,
  title text not null,
  description text not null default '',
  difficulty text not null default 'Beginner' check (difficulty in ('Beginner','Intermediate','Advanced')),
  duration_hours int not null default 30,
  priority int not null default 3 check (priority between 1 and 6),
  objectives jsonb not null default '[]'::jsonb,
  project text,
  created_at timestamptz not null default now()
);

create table if not exists public.course_modules (
  id uuid primary key default gen_random_uuid(),
  course_id text not null references public.courses (id) on delete cascade,
  title text not null,
  position int not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.lessons (
  id uuid primary key default gen_random_uuid(),
  course_id text not null references public.courses (id) on delete cascade,
  module_id uuid references public.course_modules (id) on delete set null,
  title text not null,
  position int not null default 0,
  created_at timestamptz not null default now(),
  unique (course_id, title)
);

create table if not exists public.lesson_resources (
  id uuid primary key default gen_random_uuid(),
  lesson_id uuid references public.lessons (id) on delete cascade,
  course_id text not null references public.courses (id) on delete cascade,
  title text not null,
  url text not null,
  kind text not null default 'docs',
  created_at timestamptz not null default now()
);

create table if not exists public.prerequisites (
  id uuid primary key default gen_random_uuid(),
  course_id text not null references public.courses (id) on delete cascade,
  prerequisite_course_id text not null references public.courses (id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (course_id, prerequisite_course_id)
);

create index if not exists idx_courses_track on public.courses (track_id);
create index if not exists idx_lessons_course on public.lessons (course_id);
create index if not exists idx_modules_course on public.course_modules (course_id);
create index if not exists idx_prereq_course on public.prerequisites (course_id);

-- Shared curriculum: readable by every authenticated user, writable only by
-- service-role / admins (no user insert/update/delete policies).
alter table public.curriculum_tracks enable row level security;
alter table public.courses enable row level security;
alter table public.course_modules enable row level security;
alter table public.lessons enable row level security;
alter table public.lesson_resources enable row level security;
alter table public.prerequisites enable row level security;

do $$
declare t text;
begin
  for t in select unnest(array['curriculum_tracks','courses','course_modules','lessons','lesson_resources','prerequisites'])
  loop
    execute format('drop policy if exists "authenticated read" on public.%I', t);
    execute format('create policy "authenticated read" on public.%I for select using (auth.role() = %L)', t, 'authenticated');
  end loop;
end $$;

-- Skill catalogue (shared, read-only for users; user_skills holds personal levels)
insert into public.skill_categories (id, name) values
  ('Programming','Programming'),('Mathematics','Mathematics'),('Data Science','Data Science'),
  ('Machine Learning','Machine Learning'),('Deep Learning','Deep Learning'),
  ('Generative AI','Generative AI'),('AI Engineering','AI Engineering'),
  ('Data Engineering','Data Engineering'),('Cloud','Cloud'),('MLOps','MLOps'),
  ('Software Engineering','Software Engineering'),('System Design','System Design'),
  ('Communication','Communication'),('Problem Solving','Problem Solving')
on conflict (id) do nothing;

insert into public.skills (id, name, category) values
  ('python','Python','Programming'),('sql','SQL','Programming'),
  ('statistics','Statistics','Mathematics'),('linear-algebra','Linear Algebra','Mathematics'),
  ('pandas','Pandas','Data Science'),('numpy','NumPy','Data Science'),
  ('power-bi','Power BI','Data Science'),('scikit-learn','scikit-learn','Machine Learning'),
  ('pytorch','PyTorch','Deep Learning'),('git','Git','Software Engineering'),
  ('linux','Linux','Software Engineering'),('spark','Spark','Data Engineering'),
  ('aws','AWS','Cloud'),('docker','Docker','MLOps'),('mlflow','MLflow','MLOps'),
  ('nlp','NLP','Generative AI'),('deep-learning','Deep Learning','Deep Learning'),
  ('communication','Communication','Communication'),('system-design','System Design','System Design')
on conflict (id) do nothing;

alter table public.skill_categories enable row level security;
alter table public.skills enable row level security;
drop policy if exists "authenticated read" on public.skill_categories;
drop policy if exists "authenticated read" on public.skills;
create policy "authenticated read" on public.skill_categories for select using (auth.role() = 'authenticated');
create policy "authenticated read" on public.skills for select using (auth.role() = 'authenticated');
