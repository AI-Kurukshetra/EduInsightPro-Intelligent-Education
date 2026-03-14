-- Classly Supabase schema (Postgres)
-- Execute in Supabase SQL editor or via psql.

create table if not exists public.organizations (
  id bigserial primary key,
  name text not null,
  slug text not null unique,
  created_at timestamptz not null default now()
);

create table if not exists public.app_users (
  id bigserial primary key,
  org_id bigint not null references public.organizations(id) on delete cascade,
  role text not null check (role in ('admin', 'teacher', 'parent', 'student')),
  name text not null,
  email text not null unique,
  password_hash text not null,
  status text not null default 'active',
  created_at timestamptz not null default now()
);

create table if not exists public.sessions (
  id bigserial primary key,
  user_id bigint not null references public.app_users(id) on delete cascade,
  session_token_hash text not null unique,
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);

-- Legacy table for compatibility with existing logic
create table if not exists public.teachers (
  id bigserial primary key,
  name text not null,
  email text not null
);

create table if not exists public.schools (
  id bigserial primary key,
  org_id bigint references public.organizations(id) on delete cascade,
  name text not null,
  district_name text not null,
  address text not null
);

create table if not exists public.classes (
  id bigserial primary key,
  org_id bigint references public.organizations(id) on delete cascade,
  teacher_user_id bigint references public.app_users(id) on delete set null,
  name text not null,
  subject text not null,
  grade_level text not null,
  teacher_id bigint references public.teachers(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.students (
  id bigserial primary key,
  org_id bigint references public.organizations(id) on delete cascade,
  user_id bigint references public.app_users(id) on delete set null,
  name text not null,
  grade_level text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.enrollments (
  id bigserial primary key,
  class_id bigint not null references public.classes(id) on delete cascade,
  student_id bigint not null references public.students(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (class_id, student_id)
);

create table if not exists public.assessments (
  id bigserial primary key,
  org_id bigint references public.organizations(id) on delete cascade,
  class_id bigint not null references public.classes(id) on delete cascade,
  title text not null,
  due_at timestamptz,
  question_count integer not null,
  estimated_minutes integer not null,
  status text not null check (status in ('Draft', 'Published')),
  created_at timestamptz not null default now()
);

create table if not exists public.assessment_progress (
  id bigserial primary key,
  assessment_id bigint not null references public.assessments(id) on delete cascade,
  student_id bigint not null references public.students(id) on delete cascade,
  completed boolean not null default false,
  mastery integer not null default 0,
  submitted_at timestamptz,
  created_at timestamptz not null default now(),
  unique (assessment_id, student_id)
);

create table if not exists public.assessment_questions (
  id bigserial primary key,
  assessment_id bigint not null references public.assessments(id) on delete cascade,
  prompt text not null,
  position integer not null,
  created_at timestamptz not null default now()
);

create table if not exists public.student_answers (
  id bigserial primary key,
  progress_id bigint not null references public.assessment_progress(id) on delete cascade,
  question_id bigint not null references public.assessment_questions(id) on delete cascade,
  answer_text text not null,
  submitted_at timestamptz not null default now(),
  unique (progress_id, question_id)
);

create table if not exists public.attendance_records (
  id bigserial primary key,
  org_id bigint references public.organizations(id) on delete cascade,
  class_id bigint not null references public.classes(id) on delete cascade,
  student_id bigint not null references public.students(id) on delete cascade,
  attendance_date date not null,
  status text not null check (status in ('Present', 'Absent', 'Late')),
  created_at timestamptz not null default now(),
  unique (class_id, student_id, attendance_date)
);

create table if not exists public.messages (
  id bigserial primary key,
  org_id bigint references public.organizations(id) on delete cascade,
  student_id bigint not null references public.students(id) on delete cascade,
  subject text not null,
  body text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.interventions (
  id bigserial primary key,
  org_id bigint references public.organizations(id) on delete cascade,
  student_id bigint not null references public.students(id) on delete cascade,
  class_id bigint not null references public.classes(id) on delete cascade,
  title text not null,
  detail text not null,
  status text not null check (status in ('Open', 'Closed')),
  created_at timestamptz not null default now()
);

create table if not exists public.export_logs (
  id bigserial primary key,
  org_id bigint references public.organizations(id) on delete cascade,
  created_by_user_id bigint references public.app_users(id) on delete set null,
  title text not null,
  section text not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_users_org_id on public.app_users(org_id);
create index if not exists idx_students_org_id on public.students(org_id);
create index if not exists idx_classes_org_id on public.classes(org_id);
create index if not exists idx_assessments_org_id on public.assessments(org_id);
create index if not exists idx_sessions_user_id on public.sessions(user_id);
