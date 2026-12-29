create table if not exists public.course_certificates (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  course_slug text not null,
  student_name text not null check (char_length(student_name) between 2 and 120),
  certificate_id text not null unique,
  issued_at timestamptz not null default now(),
  unique (user_id, course_slug)
);
alter table public.course_certificates enable row level security;
grant select, insert, update on public.course_certificates to authenticated;
create policy "Users can view their own certificates"
  on public.course_certificates for select to authenticated
  using ((select auth.uid()) = user_id);
create policy "Users can issue their own certificates"
  on public.course_certificates for insert to authenticated
  with check ((select auth.uid()) = user_id);
create policy "Users can update their own certificates"
  on public.course_certificates for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create table if not exists public.course_task_progress (
  user_id uuid not null references auth.users(id) on delete cascade,
  task_slug text not null check (task_slug in ('01','02','03','04','05','06','07','08','09','10')),
  completed boolean not null default false,
  learner_note text,
  completed_at timestamptz,
  primary key (user_id, task_slug)
);
alter table public.course_task_progress enable row level security;
grant select, insert, update, delete on public.course_task_progress to authenticated;
drop policy if exists "Users can view own PCB task progress" on public.course_task_progress;
create policy "Users can view own PCB task progress" on public.course_task_progress for select to authenticated using ((select auth.uid()) = user_id);
drop policy if exists "Users can add own PCB task progress" on public.course_task_progress;
create policy "Users can add own PCB task progress" on public.course_task_progress for insert to authenticated with check ((select auth.uid()) = user_id);
drop policy if exists "Users can update own PCB task progress" on public.course_task_progress;
create policy "Users can update own PCB task progress" on public.course_task_progress for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
drop policy if exists "Users can delete own PCB task progress" on public.course_task_progress;
create policy "Users can delete own PCB task progress" on public.course_task_progress for delete to authenticated using ((select auth.uid()) = user_id);


alter table public.course_task_progress add column if not exists earned_marks integer not null default 0 check (earned_marks >= 0 and earned_marks <= 15);
alter table public.course_certificates add column if not exists earned_marks integer not null default 0 check (earned_marks >= 0 and earned_marks <= 100);
alter table public.course_certificates add column if not exists rank text not null default 'U' check (rank in ('O','A','B','C','D','U'));
