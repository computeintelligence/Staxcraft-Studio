-- Multi-tenant runtime layer for generated apps (TanStack Start on Cloudflare).
--
-- Control plane: apps, domains, deployments. Data plane: app_users, app_records
-- (schemaless JSONB so generated apps never need their own SQL migrations).
--
-- Platform owners manage their own apps/domains/deployments through RLS. The end
-- users' tables (app_users, app_records) have RLS enabled and NO policies: only
-- the `runtime` Edge Function (service role) can touch them, and it scopes every
-- query by app_id. Safe to re-run.

create extension if not exists pgcrypto;

create table if not exists public.apps (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  name text not null,
  slug text not null unique,
  active_deployment_id uuid,
  worker_script_name text not null default '',
  custom_supabase_url text,
  custom_supabase_anon_key text,
  auth_config jsonb not null default '{"publicSignup": true}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists apps_owner_idx on public.apps (owner_id, created_at desc);

create table if not exists public.deployments (
  id uuid primary key default gen_random_uuid(),
  app_id uuid not null references public.apps(id) on delete cascade,
  version int not null default 1,
  r2_prefix text not null default '',
  worker_tag text not null default '',
  status text not null default 'building' check (status in ('building', 'live', 'failed')),
  created_at timestamptz not null default now(),
  unique (app_id, version)
);
create index if not exists deployments_app_idx on public.deployments (app_id, version desc);

do $$ begin
  if not exists (select 1 from pg_constraint where conname = 'apps_active_deployment_fk') then
    alter table public.apps
      add constraint apps_active_deployment_fk
      foreign key (active_deployment_id) references public.deployments(id) on delete set null;
  end if;
end $$;

create table if not exists public.domains (
  id uuid primary key default gen_random_uuid(),
  app_id uuid not null references public.apps(id) on delete cascade,
  hostname text not null unique,
  cloudflare_hostname_id text not null default '',
  ssl_status text not null default 'pending_validation'
    check (ssl_status in ('pending_validation', 'active', 'failed')),
  verification_records jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);
create index if not exists domains_app_idx on public.domains (app_id);

create table if not exists public.app_users (
  id uuid primary key default gen_random_uuid(),
  app_id uuid not null references public.apps(id) on delete cascade,
  email text not null,
  password_hash text not null,
  role text not null default 'user',
  profile jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  unique (app_id, email)
);

create table if not exists public.app_records (
  id uuid primary key default gen_random_uuid(),
  app_id uuid not null references public.apps(id) on delete cascade,
  entity text not null,
  owner_user_id uuid,
  data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists idx_app_records_lookup on public.app_records (app_id, entity, created_at desc);
create index if not exists idx_app_records_data on public.app_records using gin (data);

-- Keep updated_at fresh (reuses the helper from the builder migrations).
drop trigger if exists apps_touch_updated_at on public.apps;
create trigger apps_touch_updated_at before update on public.apps
  for each row execute function public.builder_projects_touch_updated_at();
drop trigger if exists app_records_touch_updated_at on public.app_records;
create trigger app_records_touch_updated_at before update on public.app_records
  for each row execute function public.builder_projects_touch_updated_at();

alter table public.apps enable row level security;
alter table public.domains enable row level security;
alter table public.deployments enable row level security;
alter table public.app_users enable row level security;
alter table public.app_records enable row level security;

-- apps: owner only.
drop policy if exists apps_owner_select on public.apps;
create policy apps_owner_select on public.apps for select to authenticated using (owner_id = auth.uid());
drop policy if exists apps_owner_insert on public.apps;
create policy apps_owner_insert on public.apps for insert to authenticated with check (owner_id = auth.uid());
drop policy if exists apps_owner_update on public.apps;
create policy apps_owner_update on public.apps for update to authenticated
  using (owner_id = auth.uid()) with check (owner_id = auth.uid());
drop policy if exists apps_owner_delete on public.apps;
create policy apps_owner_delete on public.apps for delete to authenticated using (owner_id = auth.uid());

-- domains: through the owning app.
drop policy if exists domains_owner_all on public.domains;
create policy domains_owner_all on public.domains for all to authenticated
  using (exists (select 1 from public.apps a where a.id = domains.app_id and a.owner_id = auth.uid()))
  with check (exists (select 1 from public.apps a where a.id = domains.app_id and a.owner_id = auth.uid()));

-- deployments: owners read; writes come from the build pipeline (service role).
drop policy if exists deployments_owner_select on public.deployments;
create policy deployments_owner_select on public.deployments for select to authenticated
  using (exists (select 1 from public.apps a where a.id = deployments.app_id and a.owner_id = auth.uid()));

-- app_users / app_records: intentionally no policies (service role gateway only).

-- Public bucket for end-user uploads (objects are namespaced `<app_id>/...`).
insert into storage.buckets (id, name, public)
values ('app-uploads', 'app-uploads', true)
on conflict (id) do nothing;
