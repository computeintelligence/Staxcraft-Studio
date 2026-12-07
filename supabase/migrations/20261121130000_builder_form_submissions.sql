-- Form and newsletter submissions for published builder sites.
--
-- Visitors are anonymous, so rows are written only by the `builderFormSubmit`
-- Edge Function with the service role key. Owners read, update and delete the
-- submissions of the projects they own; the public never sees them.
--
-- Applied with the Supabase Management API:
--   POST /v1/projects/<ref>/database/query  { "query": "<this file>" }

create table if not exists public.builder_form_submissions (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.builder_projects (id) on delete cascade,
  project_slug text not null default '',
  page_path text not null default '',
  form_id text not null default 'form',
  form_name text not null default '',
  form_type text not null default 'form'
    constraint builder_form_submissions_type_check check (form_type in ('form', 'newsletter')),
  fields jsonb not null default '{}'::jsonb,
  email text,
  status text not null default 'new'
    constraint builder_form_submissions_status_check check (status in ('new', 'read')),
  notified_at timestamptz,
  notification_error text,
  -- Salted hash of the sender's address, used only to slow down form spam.
  ip_hash text,
  created_by_id text,
  created_date timestamptz not null default now(),
  updated_date timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists builder_form_submissions_project_idx
  on public.builder_form_submissions (project_id, created_date desc);

-- One subscriber per site and email address, however many newsletter blocks
-- the site has. Regular messages are never deduplicated.
create unique index if not exists builder_form_submissions_newsletter_email_key
  on public.builder_form_submissions (project_id, lower(email))
  where form_type = 'newsletter' and email is not null;

drop trigger if exists builder_form_submissions_touch_updated_at on public.builder_form_submissions;
create trigger builder_form_submissions_touch_updated_at
  before update on public.builder_form_submissions
  for each row execute function public.builder_projects_touch_updated_at();

alter table public.builder_form_submissions enable row level security;

drop policy if exists builder_form_submissions_owner_select on public.builder_form_submissions;
create policy builder_form_submissions_owner_select on public.builder_form_submissions
  for select to authenticated using (
    exists (
      select 1 from public.builder_projects project
      where project.id = builder_form_submissions.project_id
        and project.user_id = auth.uid()
    )
  );

drop policy if exists builder_form_submissions_owner_update on public.builder_form_submissions;
create policy builder_form_submissions_owner_update on public.builder_form_submissions
  for update to authenticated
  using (
    exists (
      select 1 from public.builder_projects project
      where project.id = builder_form_submissions.project_id
        and project.user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.builder_projects project
      where project.id = builder_form_submissions.project_id
        and project.user_id = auth.uid()
    )
  );

drop policy if exists builder_form_submissions_owner_delete on public.builder_form_submissions;
create policy builder_form_submissions_owner_delete on public.builder_form_submissions
  for delete to authenticated using (
    exists (
      select 1 from public.builder_projects project
      where project.id = builder_form_submissions.project_id
        and project.user_id = auth.uid()
    )
  );
