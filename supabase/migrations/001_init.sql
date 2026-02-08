-- Schema for School Readiness (IQ) Test Site

create table if not exists schools (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  country text default 'Morocco',
  created_at timestamptz default now()
);

create table if not exists profiles (
  id uuid primary key,
  role text not null check (role in ('school_admin', 'student')),
  school_id uuid references schools(id) on delete set null,
  full_name text,
  preferred_lang text default 'fr' check (preferred_lang in ('ar', 'fr')),
  created_at timestamptz default now()
);

create table if not exists tests (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references schools(id) on delete cascade,
  title text not null,
  language text not null check (language in ('ar', 'fr')),
  duration_seconds int not null,
  pass_score_percent int not null check (pass_score_percent between 0 and 100),
  is_published boolean default false,
  created_at timestamptz default now()
);

create table if not exists questions (
  id uuid primary key default gen_random_uuid(),
  test_id uuid not null references tests(id) on delete cascade,
  prompt text not null,
  prompt_image_url text,
  type text default 'mcq',
  points int default 1,
  order_index int not null
);

create table if not exists question_options (
  id uuid primary key default gen_random_uuid(),
  question_id uuid not null references questions(id) on delete cascade,
  label text not null,
  is_correct boolean default false,
  order_index int not null
);

create table if not exists test_assignments (
  id uuid primary key default gen_random_uuid(),
  test_id uuid not null references tests(id) on delete cascade,
  student_id uuid not null references profiles(id) on delete cascade,
  can_retake boolean default false,
  max_attempts int default 1,
  assigned_at timestamptz default now(),
  unique (test_id, student_id)
);

create table if not exists test_attempts (
  id uuid primary key default gen_random_uuid(),
  assignment_id uuid not null references test_assignments(id) on delete cascade,
  student_id uuid not null references profiles(id) on delete cascade,
  test_id uuid not null references tests(id) on delete cascade,
  started_at timestamptz,
  ended_at timestamptz,
  status text default 'in_progress' check (status in ('in_progress', 'submitted', 'expired')),
  score_points int default 0,
  score_percent int default 0,
  recommendation text check (recommendation in ('pass', 'fail'))
);

create table if not exists answers (
  id uuid primary key default gen_random_uuid(),
  attempt_id uuid not null references test_attempts(id) on delete cascade,
  question_id uuid not null references questions(id) on delete cascade,
  selected_option_id uuid not null references question_options(id) on delete cascade,
  answered_at timestamptz default now(),
  unique (attempt_id, question_id)
);

create index if not exists idx_tests_school_id on tests(school_id);
create index if not exists idx_questions_test_id on questions(test_id);
create index if not exists idx_assignments_test_student on test_assignments(test_id, student_id);
create index if not exists idx_attempts_test_student on test_attempts(test_id, student_id);
create index if not exists idx_answers_attempt_id on answers(attempt_id);

alter table schools enable row level security;
alter table profiles enable row level security;
alter table tests enable row level security;
alter table questions enable row level security;
alter table question_options enable row level security;
alter table test_assignments enable row level security;
alter table test_attempts enable row level security;
alter table answers enable row level security;

-- Profiles: allow users to read their own profile
create policy "Profiles self read" on profiles
  for select
  using (id = auth.uid());

create policy "Profiles self update" on profiles
  for update
  using (id = auth.uid())
  with check (id = auth.uid());

create policy "Admins read profiles" on profiles
  for select
  using (
    exists (
      select 1
      from profiles p
      where p.id = auth.uid()
        and p.role = 'school_admin'
        and p.school_id = profiles.school_id
    )
  );

-- Schools: admins can read their own school
create policy "Admins read schools" on schools
  for select
  using (
    exists (
      select 1
      from profiles p
      where p.id = auth.uid()
        and p.role = 'school_admin'
        and p.school_id = schools.id
    )
  );

-- Tests: admins manage tests in their school
create policy "Admins manage tests" on tests
  for all
  using (
    exists (
      select 1
      from profiles p
      where p.id = auth.uid()
        and p.role = 'school_admin'
        and p.school_id = tests.school_id
    )
  )
  with check (
    exists (
      select 1
      from profiles p
      where p.id = auth.uid()
        and p.role = 'school_admin'
        and p.school_id = tests.school_id
    )
  );

-- Questions
create policy "Admins manage questions" on questions
  for all
  using (
    exists (
      select 1
      from tests t
      join profiles p on p.id = auth.uid()
      where t.id = questions.test_id
        and p.role = 'school_admin'
        and p.school_id = t.school_id
    )
  )
  with check (
    exists (
      select 1
      from tests t
      join profiles p on p.id = auth.uid()
      where t.id = questions.test_id
        and p.role = 'school_admin'
        and p.school_id = t.school_id
    )
  );

-- Question options: admins only
create policy "Admins manage options" on question_options
  for all
  using (
    exists (
      select 1
      from questions q
      join tests t on t.id = q.test_id
      join profiles p on p.id = auth.uid()
      where q.id = question_options.question_id
        and p.role = 'school_admin'
        and p.school_id = t.school_id
    )
  )
  with check (
    exists (
      select 1
      from questions q
      join tests t on t.id = q.test_id
      join profiles p on p.id = auth.uid()
      where q.id = question_options.question_id
        and p.role = 'school_admin'
        and p.school_id = t.school_id
    )
  );

-- Test assignments
create policy "Students read assignments" on test_assignments
  for select
  using (student_id = auth.uid());

create policy "Admins manage assignments" on test_assignments
  for all
  using (
    exists (
      select 1
      from tests t
      join profiles p on p.id = auth.uid()
      where t.id = test_assignments.test_id
        and p.role = 'school_admin'
        and p.school_id = t.school_id
    )
  )
  with check (
    exists (
      select 1
      from tests t
      join profiles p on p.id = auth.uid()
      where t.id = test_assignments.test_id
        and p.role = 'school_admin'
        and p.school_id = t.school_id
    )
  );

-- Test attempts
create policy "Students manage attempts" on test_attempts
  for all
  using (student_id = auth.uid())
  with check (student_id = auth.uid());

create policy "Admins manage attempts" on test_attempts
  for all
  using (
    exists (
      select 1
      from tests t
      join profiles p on p.id = auth.uid()
      where t.id = test_attempts.test_id
        and p.role = 'school_admin'
        and p.school_id = t.school_id
    )
  )
  with check (
    exists (
      select 1
      from tests t
      join profiles p on p.id = auth.uid()
      where t.id = test_attempts.test_id
        and p.role = 'school_admin'
        and p.school_id = t.school_id
    )
  );

-- Answers
create policy "Students manage answers" on answers
  for all
  using (
    exists (
      select 1
      from test_attempts a
      where a.id = answers.attempt_id
        and a.student_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1
      from test_attempts a
      where a.id = answers.attempt_id
        and a.student_id = auth.uid()
    )
  );

create policy "Admins manage answers" on answers
  for all
  using (
    exists (
      select 1
      from test_attempts a
      join tests t on t.id = a.test_id
      join profiles p on p.id = auth.uid()
      where a.id = answers.attempt_id
        and p.role = 'school_admin'
        and p.school_id = t.school_id
    )
  )
  with check (
    exists (
      select 1
      from test_attempts a
      join tests t on t.id = a.test_id
      join profiles p on p.id = auth.uid()
      where a.id = answers.attempt_id
        and p.role = 'school_admin'
        and p.school_id = t.school_id
    )
  );

-- Automatically create profile rows for new auth users
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, role, preferred_lang)
  values (new.id, 'student', 'fr')
  on conflict (id) do nothing;
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
after insert on auth.users
for each row execute procedure public.handle_new_user();
