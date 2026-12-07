-- Version history for AI builder projects.
--
-- Every completed assistant turn stores a snapshot of the generated files, so
-- the studio can restore any earlier working state.

alter table public.ai_projects
  add column if not exists versions jsonb not null default '[]'::jsonb;

comment on column public.ai_projects.versions is 'Snapshots of {id, at, files, summary} for instant rollback.';
