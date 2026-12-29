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
