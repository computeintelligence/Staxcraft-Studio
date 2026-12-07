-- Full-stack metadata for AI builder projects.
--
-- `plan` holds the Full-Stack Build Plan the agent produced before writing
-- code; `stack` and `readiness` record what the build actually ships so the
-- project list can show "Frontend + Local State" or "Full-Stack".

alter table public.ai_projects
  add column if not exists plan jsonb not null default '{}'::jsonb;

alter table public.ai_projects
  add column if not exists stack text not null default 'static';

alter table public.ai_projects
  add column if not exists readiness jsonb not null default '{}'::jsonb;

comment on column public.ai_projects.plan is 'Full-Stack Build Plan: stack, pages, data model, api, state, order.';
comment on column public.ai_projects.stack is 'static (frontend + local state) or fullstack (db / auth / edge).';
comment on column public.ai_projects.readiness is 'Verdict from the build: level, tables, edge functions, issues.';
