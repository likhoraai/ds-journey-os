-- DS Journey OS — Migration 001: core user tables, RLS, storage buckets
-- Run in Supabase Dashboard → SQL Editor (or: supabase db push).
-- Every private table: UUID PK, user_id ownership, created_at/updated_at,
-- RLS enabled, authenticated users can only touch their own rows.
-- NEVER put the service-role key in frontend code.

create extension if not exists "pgcrypto";

-- Updated-at helper
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ============ Profiles & settings ============
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text,
  full_name text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.user_settings (
  user_id uuid primary key references auth.users (id) on delete cascade,
  theme text not null default 'system' check (theme in ('light','dark','system')),
  primary_cloud text not null default 'AWS' check (primary_cloud in ('AWS','Azure','GCP')),
  daily_target_minutes int not null default 180,
  target_job_year int not null default 2030,
  target_senior_year int not null default 2035,
  specialization text not null default 'AI Engineering',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.user_goals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null,
  description text,
  target_year int,
  status text not null default 'active' check (status in ('active','completed','paused')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.career_goals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  role text not null,
  target_year int,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ============ Learning records ============
create table if not exists public.user_course_enrollments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  course_id text not null,
  status text not null default 'active' check (status in ('active','paused','completed')),
  started_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, course_id)
);
create table if not exists public.lesson_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  course_id text not null,
  lesson text not null,
  status text not null default 'not-started'
    check (status in ('not-started','learning','practicing','needs-revision','completed','mastered')),
  confidence int not null default 1 check (confidence between 1 and 5),
  evidence jsonb not null default '{"understanding":false,"practice":false,"assessment":false,"revision":false,"implementation":false}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, course_id, lesson)
);
create table if not exists public.learning_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  course_id text,
  lesson text,
  minutes int not null default 0,
  notes text,
  started_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);
create table if not exists public.study_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  date date not null default current_date,
  minutes int not null default 0,
  kind text,
  created_at timestamptz not null default now()
);
create table if not exists public.focus_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  course_id text,
  task_id uuid,
  objective text,
  minutes int not null default 0,
  notes text,
  distractions text[] not null default '{}',
  started_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);
create table if not exists public.distraction_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  focus_session_id uuid references public.focus_sessions (id) on delete set null,
  distraction text not null,
  logged_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

-- ============ Tasks, planner, notes ============
create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null,
  description text,
  status text not null default 'todo' check (status in ('todo','in-progress','done','cancelled')),
  priority text not null default 'medium' check (priority in ('low','medium','high','urgent')),
  due_date date,
  estimated_minutes int,
  actual_minutes int,
  course_id text,
  project_id uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.daily_plans (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  date date not null,
  start_time text not null,
  end_time text not null,
  title text not null,
  kind text not null default 'study',
  confirmed boolean not null default false,
  done boolean not null default false,
  actual_minutes int,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.notes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null,
  content text not null default '',
  category text not null default 'General knowledge',
  tags text[] not null default '{}',
  course_id text,
  is_favorite boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.learning_notes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  note_id uuid references public.notes (id) on delete cascade,
  course_id text,
  lesson text,
  created_at timestamptz not null default now()
);
create table if not exists public.note_folders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null,
  created_at timestamptz not null default now()
);

-- ============ Revision & flashcards ============
create table if not exists public.revision_cards (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  question text not null,
  answer text not null,
  topic text not null default 'General',
  course_id text,
  difficulty int not null default 2 check (difficulty between 1 and 5),
  confidence int not null default 1 check (confidence between 1 and 5),
  next_review date not null default current_date,
  review_count int not null default 0,
  mistakes int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.revision_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  card_id uuid references public.revision_cards (id) on delete cascade,
  outcome text not null check (outcome in ('forgot','difficult','partial','understood','easy')),
  reviewed_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);
create table if not exists public.revisions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  course_id text,
  lesson text,
  next_revision date,
  confidence int check (confidence between 1 and 5),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ============ Projects ============
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null,
  category text not null default 'Data Analysis',
  status text not null default 'idea'
    check (status in ('idea','research','data','development','testing','deployment','documentation','completed')),
  objective text,
  problem_statement text,
  tech_stack text,
  github_url text,
  live_url text,
  course_id text,
  reflection text,
  checklist jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.project_milestones (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  project_id uuid not null references public.projects (id) on delete cascade,
  title text not null,
  done boolean not null default false,
  due_date date,
  created_at timestamptz not null default now()
);
create table if not exists public.project_evidence (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  project_id uuid not null references public.projects (id) on delete cascade,
  skill_id text,
  description text,
  url text,
  created_at timestamptz not null default now()
);
create table if not exists public.project_resources (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  project_id uuid not null references public.projects (id) on delete cascade,
  title text not null,
  url text,
  kind text,
  created_at timestamptz not null default now()
);

-- ============ Skills & assessments ============
create table if not exists public.skill_categories (
  id text primary key,
  name text not null
);
create table if not exists public.skills (
  id text primary key,
  name text not null,
  category text not null references public.skill_categories (id)
);
create table if not exists public.user_skills (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  skill_id text not null references public.skills (id),
  level int not null default 1 check (level between 1 and 5),
  confidence int not null default 1 check (confidence between 1 and 5),
  evidence text[] not null default '{}',
  last_practiced date,
  next_action text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, skill_id)
);
create table if not exists public.skill_assessments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  skill_id text not null references public.skills (id),
  level text not null check (level in ('beginner','intermediate','advanced')),
  score int,
  total int,
  assessed_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);
create table if not exists public.assessments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null,
  course_id text,
  kind text not null default 'quiz',
  created_at timestamptz not null default now()
);
create table if not exists public.quiz_questions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  assessment_id uuid references public.assessments (id) on delete cascade,
  question text not null,
  options jsonb,
  correct_answer text,
  topic text,
  difficulty text,
  created_at timestamptz not null default now()
);
create table if not exists public.quiz_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  quiz_title text not null,
  course_id text,
  score int not null default 0,
  total int not null default 0,
  weak_topics text[] not null default '{}',
  date date not null default current_date,
  created_at timestamptz not null default now()
);

-- ============ University ============
create table if not exists public.academic_semesters (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  semester int not null,
  year int,
  created_at timestamptz not null default now(),
  unique (user_id, semester)
);
create table if not exists public.academic_subjects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  semester int not null,
  name text not null,
  code text,
  credits int,
  faculty text,
  marks int,
  total_marks int,
  attendance_pct int,
  mapped_track_id text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.academic_assignments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  subject_id uuid references public.academic_subjects (id) on delete set null,
  title text not null,
  due_date date not null,
  status text not null default 'pending' check (status in ('pending','submitted','graded')),
  marks int,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.university_exams (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  subject_id uuid references public.academic_subjects (id) on delete set null,
  title text not null,
  exam_date date not null,
  marks int,
  total_marks int,
  created_at timestamptz not null default now()
);

-- ============ Career, resources, research, coding, datasets ============
create table if not exists public.job_applications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  company text not null,
  role text not null,
  status text not null default 'interested'
    check (status in ('interested','applied','assessment','interview','rejected','offer','accepted')),
  applied_date date not null default current_date,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.interview_records (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  application_id uuid references public.job_applications (id) on delete set null,
  category text not null,
  questions text[] not null default '{}',
  self_score int check (self_score between 1 and 5),
  feedback text,
  interviewed_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);
create table if not exists public.interview_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  track text not null,
  duration_minutes int,
  score int,
  total int,
  feedback text,
  created_at timestamptz not null default now()
);
create table if not exists public.learning_resources (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null,
  url text not null,
  category text not null default 'docs',
  course_id text,
  status text not null default 'saved' check (status in ('saved','in-progress','completed')),
  rating int not null default 0 check (rating between 0 and 5),
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.research_papers (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null,
  authors text not null default '',
  year int,
  venue text,
  url text,
  status text not null default 'to-read' check (status in ('to-read','reading','reviewed','implemented')),
  abstract text,
  understanding text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.coding_exercises (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null,
  kind text not null check (kind in ('python','sql','dsa','stats','ml')),
  difficulty text not null default 'Beginner',
  course_id text,
  question text not null,
  expected_output text,
  external_url text,
  status text not null default 'not-started' check (status in ('not-started','attempted','solved')),
  attempts int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.coding_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  exercise_id uuid not null references public.coding_exercises (id) on delete cascade,
  code text,
  actual_output text,
  passed boolean,
  attempted_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);
create table if not exists public.datasets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null,
  source text,
  download_url text,
  license text,
  file_type text,
  size_bytes bigint,
  row_count int,
  column_count int,
  description text,
  quality_notes text,
  storage_path text,
  is_private boolean not null default true,
  created_at timestamptz not null default now()
);
create table if not exists public.knowledge_graph_relationships (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  from_type text not null,
  from_id text not null,
  to_type text not null,
  to_id text not null,
  relation text not null default 'prerequisite',
  created_at timestamptz not null default now()
);
create table if not exists public.attachments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  bucket text not null,
  storage_path text not null,
  file_name text not null,
  file_type text,
  size_bytes bigint,
  linked_type text,
  linked_id text,
  created_at timestamptz not null default now()
);
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null,
  body text,
  kind text not null default 'reminder',
  read boolean not null default false,
  created_at timestamptz not null default now()
);
create table if not exists public.notification_preferences (
  user_id uuid primary key references auth.users (id) on delete cascade,
  revision_reminders boolean not null default true,
  daily_planning_reminders boolean not null default true,
  weekly_review_reminders boolean not null default true,
  assignment_deadlines boolean not null default true,
  project_deadlines boolean not null default true,
  monthly_review_reminders boolean not null default true,
  email_enabled boolean not null default false,
  push_enabled boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.weekly_reviews (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  week_start date not null,
  learned text,
  difficulties text,
  incomplete_tasks text,
  next_week text,
  created_at timestamptz not null default now()
);
create table if not exists public.monthly_reviews (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  month date not null,
  skills_improved text,
  projects_progress text,
  missed text,
  next_priority text,
  created_at timestamptz not null default now()
);
create table if not exists public.productivity_reports (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  period text not null,
  planned_minutes int not null default 0,
  actual_minutes int not null default 0,
  tasks_completed int not null default 0,
  tasks_missed int not null default 0,
  topics_learned int not null default 0,
  revisions_completed int not null default 0,
  summary jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create table if not exists public.learning_recommendations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  course_id text,
  reason text,
  priority int not null default 3,
  dismissed boolean not null default false,
  created_at timestamptz not null default now()
);

-- ============ Indexes ============
create index if not exists idx_tasks_user_due on public.tasks (user_id, due_date);
create index if not exists idx_tasks_user_status on public.tasks (user_id, status);
create index if not exists idx_notes_user_cat on public.notes (user_id, category);
create index if not exists idx_lesson_progress_user on public.lesson_progress (user_id, course_id);
create index if not exists idx_focus_user_started on public.focus_sessions (user_id, started_at);
create index if not exists idx_cards_user_next on public.revision_cards (user_id, next_review);
create index if not exists idx_projects_user_status on public.projects (user_id, status);
create index if not exists idx_plans_user_date on public.daily_plans (user_id, date);
create index if not exists idx_subjects_user_sem on public.academic_subjects (user_id, semester);
create index if not exists idx_assignments_user_due on public.academic_assignments (user_id, due_date);
create index if not exists idx_apps_user_status on public.job_applications (user_id, status);
create index if not exists idx_attempts_user_date on public.quiz_attempts (user_id, date);

-- updated_at triggers
do $$
declare t text;
begin
  for t in select table_name from information_schema.columns
    where table_schema = 'public' and column_name = 'updated_at'
  loop
    execute format('drop trigger if exists trg_updated_at on public.%I', t);
    execute format('create trigger trg_updated_at before update on public.%I for each row execute function public.set_updated_at()', t);
  end loop;
end $$;

-- ============ RLS: user-owned tables ============
do $$
declare t text;
begin
  for t in select table_name from information_schema.tables
    where table_schema = 'public'
    and table_name in (
      'profiles','user_settings','user_goals','career_goals','user_course_enrollments',
      'lesson_progress','learning_sessions','study_sessions','focus_sessions','distraction_logs',
      'tasks','daily_plans','notes','learning_notes','note_folders','revision_cards','revision_sessions',
      'revisions','projects','project_milestones','project_evidence','project_resources',
      'user_skills','skill_assessments','assessments','quiz_questions','quiz_attempts',
      'academic_semesters','academic_subjects','academic_assignments','university_exams',
      'job_applications','interview_records','interview_sessions','learning_resources',
      'research_papers','coding_exercises','coding_attempts','datasets',
      'knowledge_graph_relationships','attachments','notifications','notification_preferences',
      'weekly_reviews','monthly_reviews','productivity_reports','learning_recommendations'
    )
  loop
    execute format('alter table public.%I enable row level security', t);
    execute format('drop policy if exists "own rows" on public.%I', t);
    if t = 'profiles' then
      execute 'create policy "own rows" on public.profiles for all using (auth.uid() = id) with check (auth.uid() = id)';
    elsif t = 'user_settings' or t = 'notification_preferences' then
      execute format('create policy "own rows" on public.%I for all using (auth.uid() = user_id) with check (auth.uid() = user_id)', t);
    else
      execute format('create policy "own rows" on public.%I for all using (auth.uid() = user_id) with check (auth.uid() = user_id)', t);
    end if;
  end loop;
end $$;

-- ============ Storage buckets (private, user-scoped) ============
insert into storage.buckets (id, name, public) values
  ('syllabus', 'syllabus', false),
  ('note-attachments', 'note-attachments', false),
  ('project-files', 'project-files', false),
  ('datasets', 'datasets', false)
on conflict (id) do nothing;

-- Storage policies: users can only access objects inside their own folder (user_id prefix).
do $$
declare b text;
begin
  for b in select unnest(array['syllabus','note-attachments','project-files','datasets'])
  loop
    execute format('drop policy if exists "own objects read" on storage.objects');
    -- policies are per-bucket via bucket_id checks; create once per bucket name
    execute format($p$
      create policy "own objects %s" on storage.objects for all
      using (bucket_id = '%s' and auth.uid()::text = (storage.foldername(name))[1])
      with check (bucket_id = '%s' and auth.uid()::text = (storage.foldername(name))[1])
    $p$, b, b, b);
  end loop;
end $$;
