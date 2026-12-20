-- VEXORIANT PCB Studio cloud project storage
create table if not exists public.pcb_projects (
  id text not null,
  owner_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  type text not null default 'Custom PCB',
  status text not null default 'Draft',
  design jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (owner_id, id)
);

create index if not exists pcb_projects_owner_updated_idx
  on public.pcb_projects (owner_id, updated_at desc);

alter table public.pcb_projects enable row level security;

drop policy if exists "Users manage their own PCB projects" on public.pcb_projects;
create policy "Users manage their own PCB projects"
  on public.pcb_projects
  for all
  to authenticated
  using (owner_id = auth.uid())
  with check (owner_id = auth.uid());

-- Keep updated_at current for every cloud save.
create or replace function public.set_pcb_project_updated_at()
returns trigger language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists set_pcb_project_updated_at on public.pcb_projects;
create trigger set_pcb_project_updated_at
before update on public.pcb_projects
for each row execute procedure public.set_pcb_project_updated_at();
