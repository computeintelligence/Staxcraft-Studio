-- AI builder: apps generated from a prompt by the `aiBuilder` Edge Function.
--
-- A project is a set of source files (index.html / styles.css / app.js) plus the
-- chat transcript the user iterates with. The browser assembles the files into a
-- sandboxed preview; the owner is the only one who can read or write the row.
--
-- Applied with the Supabase Management API:
--   POST /v1/projects/<ref>/database/query  { "query": "<this file>" }

create table if not exists public.ai_projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid(),
  name text not null default 'Untitled app',
  prompt text not null default '',
  files jsonb not null default '{}'::jsonb,
  messages jsonb not null default '[]'::jsonb,
  model text not null default '',
  -- Bookkeeping columns the app's data layer stamps on every row.
  created_by_id text,
  created_date timestamptz not null default now(),
  updated_date timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists ai_projects_user_id_idx on public.ai_projects (user_id, updated_date desc);

drop trigger if exists ai_projects_touch_updated_at on public.ai_projects;
create trigger ai_projects_touch_updated_at
  before update on public.ai_projects
  for each row execute function public.builder_projects_touch_updated_at();

alter table public.ai_projects enable row level security;

drop policy if exists ai_projects_owner_select on public.ai_projects;
create policy ai_projects_owner_select on public.ai_projects
  for select to authenticated using (user_id = auth.uid());

drop policy if exists ai_projects_owner_insert on public.ai_projects;
create policy ai_projects_owner_insert on public.ai_projects
  for insert to authenticated with check (user_id = auth.uid());

drop policy if exists ai_projects_owner_update on public.ai_projects;
create policy ai_projects_owner_update on public.ai_projects
  for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

drop policy if exists ai_projects_owner_delete on public.ai_projects;
create policy ai_projects_owner_delete on public.ai_projects
  for delete to authenticated using (user_id = auth.uid());
