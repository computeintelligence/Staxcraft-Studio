-- Visual app builder: projects designed in the browser (GrapesJS) and compiled
-- to Android / desktop binaries by the GitHub Actions pipelines.
--
-- Applied with the Supabase Management API:
--   POST /v1/projects/<ref>/database/query  { "query": "<this file>" }

do $$
begin
  create type public.builder_build_status as enum ('idle', 'building', 'completed', 'failed');
exception
  when duplicate_object then null;
end $$;

create table if not exists public.builder_projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid(),
  app_name text not null default 'Untitled app',
  slug text not null,
  project_json jsonb not null default '{}'::jsonb,
  compiled_html text not null default '',
  compiled_css text not null default '',
  published_url text,
  mobile_build_status public.builder_build_status not null default 'idle',
  desktop_build_status public.builder_build_status not null default 'idle',
  artifact_urls jsonb not null default '{}'::jsonb,
  -- Bookkeeping columns the app's data layer stamps on every row.
  created_by_id text,
  created_date timestamptz not null default now(),
  updated_date timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint builder_projects_slug_format
    check (slug ~ '^[a-z0-9](?:[a-z0-9-]{0,60}[a-z0-9])?$')
);

create unique index if not exists builder_projects_slug_key on public.builder_projects (slug);
create index if not exists builder_projects_user_id_idx on public.builder_projects (user_id);

create or replace function public.builder_projects_touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists builder_projects_touch_updated_at on public.builder_projects;
create trigger builder_projects_touch_updated_at
  before update on public.builder_projects
  for each row execute function public.builder_projects_touch_updated_at();

alter table public.builder_projects enable row level security;

drop policy if exists builder_projects_owner_select on public.builder_projects;
create policy builder_projects_owner_select on public.builder_projects
  for select to authenticated using (user_id = auth.uid());

-- A published site is public: the viewer route reads it without a session.
drop policy if exists builder_projects_published_select on public.builder_projects;
create policy builder_projects_published_select on public.builder_projects
  for select to anon, authenticated using (published_url is not null);

drop policy if exists builder_projects_owner_insert on public.builder_projects;
create policy builder_projects_owner_insert on public.builder_projects
  for insert to authenticated with check (user_id = auth.uid());

drop policy if exists builder_projects_owner_update on public.builder_projects;
create policy builder_projects_owner_update on public.builder_projects
  for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

drop policy if exists builder_projects_owner_delete on public.builder_projects;
create policy builder_projects_owner_delete on public.builder_projects
  for delete to authenticated using (user_id = auth.uid());

-- Live build status in the editor without polling.
do $$
begin
  alter publication supabase_realtime add table public.builder_projects;
exception
  when duplicate_object then null;
end $$;

-- Public bucket for uploaded logos, photos and media referenced by project_json.
insert into storage.buckets (id, name, public)
values ('builder-assets', 'builder-assets', true)
on conflict (id) do update set public = true;

drop policy if exists builder_assets_read on storage.objects;
create policy builder_assets_read on storage.objects
  for select to anon, authenticated using (bucket_id = 'builder-assets');

drop policy if exists builder_assets_write on storage.objects;
create policy builder_assets_write on storage.objects
  for insert to anon, authenticated with check (bucket_id = 'builder-assets');

drop policy if exists builder_assets_update on storage.objects;
create policy builder_assets_update on storage.objects
  for update to anon, authenticated
  using (bucket_id = 'builder-assets') with check (bucket_id = 'builder-assets');
