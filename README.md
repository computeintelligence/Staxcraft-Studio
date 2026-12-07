# Base44 Project

Use this repository to run and edit the app locally, then publish changes back through Base44.

Any change pushed to the repo will also be reflected in the Base44 Builder.

## Prerequisites

1. Clone the repository using the project's Git URL.
2. Navigate to the project directory.
3. Install dependencies: `npm install`.
4. Install the Base44 CLI: `npm install -g base44@latest`.
5. Install [Deno](https://docs.deno.com/runtime/getting_started/installation/) — the local Base44 backend runs on it.

Run `base44 --help` (or see the [CLI reference](https://docs.base44.com/developers/references/cli/commands/introduction)) for the full command surface.

## Run Locally

Three commands, from the project root:

```bash
base44 login   # one-time per machine
base44 link    # one-time per clone
base44 dev     # local backend + frontend together
```

Open the frontend URL that `base44 dev` prints (typically `http://localhost:5173`).

Notes:

- **Every fresh clone needs `base44 link`.** It writes `base44/.app.jsonc` (the app-id pointer), which is deliberately gitignored. Your app id is in the Builder URL (`app.base44.com/apps/<id>/...`); `base44 link --help` shows the non-interactive flags.
- **`base44 dev` runs the frontend for you** (via `site.serveCommand` in this repo's `base44/config.jsonc`) — never run `npm run dev` yourself: alone it serves a UI with no backend behind it (`[base44] Proxy not enabled`, every `/api` call fails), and alongside `base44 dev` the second Vite silently takes the next port and you end up looking at the wrong one.
- **The app must be published at least once for the UI to load under `base44 dev`.** The frontend boots by fetching app settings from the hosted app; before the first publish that fails and every page redirects to login. The local API works regardless.
- Entities, functions, and auth run locally — entity data is **in-memory only**, wiped when `base44 dev` restarts. Everything else (Core integrations, OAuth login) is forwarded to your deployed app. Full breakdown: [Local development overview](https://docs.base44.com/developers/backend/overview/local-dev/local-development-overview).

## Frontend Only, Hosted Backend

To work on just the frontend against your app's live hosted backend:

```bash
base44 dev --remote
```

⚠️ In this mode writes go to your app's **production data** — plain `base44 dev` keeps everything local.

## Deploy on Netlify

`netlify.toml` holds the deployment config, so Netlify needs no build settings
entered by hand:

- build command `npm run build`, output `dist`
- Node 22 (`NODE_VERSION = "22"`)
- an SPA fallback that serves `index.html` for every route
- immutable caching for the fingerprinted `/assets/*` bundles

Before the first build, set these environment variables in
**Site configuration → Environment variables** (they are read at build time and
inlined into the bundle):

| Variable | Value |
| --- | --- |
| `VITE_SUPABASE_URL` | your Supabase project URL, e.g. `https://<project>.supabase.co` |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | the project's public publishable/anon key |

`VITE_SUPABASE_ANON_KEY` is accepted instead of the publishable key. These are
public client values, but keep them in Netlify's settings rather than in git.

Do **not** tick `Contains secret values` on those two variables. Vite inlines
them into the client bundle, so Netlify's secret scanning would find them in
`dist/` and fail the deploy with `Exposed secrets detected` / exit code 2.
`netlify.toml` lists them in `SECRETS_SCAN_OMIT_KEYS` as a backstop, but a
variable already flagged as a secret keeps that flag, so delete and re-add it
without the flag if a deploy fails this way. Real secrets (service role key,
Supabase access token) never belong in `VITE_*` variables — Vite would publish
them in the bundle.

To deploy, connect the repository in Netlify and let it read `netlify.toml`;
every push to the production branch redeploys, and pull requests get deploy
previews. The build can be checked locally with `npm run build`.

## Build Pipeline Credentials

The build pipeline runs in the Supabase Edge Functions under
`supabase/functions/` (project `rvrhhmmvzqxlzhqqxmao`), so its credentials are
Supabase **function secrets** — not Base44 secrets. Base44's Secrets page feeds
the legacy `base44/functions` tree only and will not reach the running backend.

Required names:

| Secret | Value |
| --- | --- |
| `GITHUB_OWNER` | GitHub account or organisation that owns the compiler repository |
| `GITHUB_REPO` | Compiler repository name (e.g. `app-compiler-template`) |
| `GITHUB_TOKEN` | Fine-grained PAT with **Contents**, **Actions** and **Workflows** read/write on that repository |
| `BUILD_WEBHOOK_SECRET` | Shared secret the runner returns with each build result. Must match the repository's `WEBHOOK_SECRET` Actions secret |

Set them in **Supabase → Project Settings → Edge Functions → Secrets**, or with
the CLI:

```bash
supabase secrets set --project-ref rvrhhmmvzqxlzhqqxmao \
  GITHUB_OWNER=... GITHUB_REPO=... GITHUB_TOKEN=... BUILD_WEBHOOK_SECRET=...
```

`BUILD_WEBHOOK_SECRET` also keys the credential vault that seals a supplied
Supabase key at rest, so builds fail with "The Supabase key could not be stored
securely" while it is missing.

If a build stops with **`Wrapper update failed: Not Found`**, GitHub is refusing
the workflow-file update, not reporting a missing file: the token may read the
template repository but lacks **Contents** or **Workflows** write permission on
it. Grant both (or use a token that has them) and run Settings → Build pipeline →
Update workflow. On the compiler repository, add the matching
`WEBHOOK_SECRET` Actions secret and keep `.github/workflows/build.yml` in place;
Settings → Build pipeline copies both.

If a build stops with **`GITHUB_TOKEN cannot start builds ... (403)`** — GitHub's
raw answer is `Resource not accessible by personal access token` — the token is
valid and can read the repository but not write to it. Dispatching a build needs
**Contents: Read and write** on the compiler repository, and updating the
workflow files also needs **Actions** and **Workflows** write. Save a fine-grained
token with all of those in the Supabase function secrets above. Settings → Build
pipeline warns when the saved token can read the repository but cannot dispatch.

## Visual App Builder

The browser-based designer turns a page into a publishable site and a set of
compiled binaries without a per-user server.

| Route | What it does |
| --- | --- |
| `/builder` | Lists the signed-in user's builder apps and creates new ones. |
| `/builder/:id` | GrapesJS editor: mobile-first blocks, image uploads, save draft, publish, compile. |
| `/site/:slug` | Public, signed-out viewer. Renders the published HTML/CSS inside a sandboxed iframe with no app shell. |

### Data

`supabase/migrations/20261121120000_builder_projects.sql` creates:

- `public.builder_projects` with `id`, `user_id`, `app_name`, `slug` (unique),
  `project_json`, `compiled_html`, `compiled_css`, `published_url`,
  `mobile_build_status`, `desktop_build_status`, `artifact_urls`, `updated_at`.
  Both status columns use the `builder_build_status` enum
  (`idle` / `building` / `completed` / `failed`).
- Owner-only RLS for writes plus a public read policy for published rows, so the
  viewer route works without a session.
- A `builder-assets` public Storage bucket for uploaded logos, photos and media.

Apply it with the Management API:

```bash
curl -X POST "https://api.supabase.com/v1/projects/rvrhhmmvzqxlzhqqxmao/database/query" \
  -H "Authorization: Bearer $SUPABASE_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  --data "$(node -e 'console.log(JSON.stringify({query: require("fs").readFileSync("supabase/migrations/20261121120000_builder_projects.sql","utf8")}))')"
```

### Forms and newsletters

Every form on a published site works: the sandboxed page reports the submission
to its viewer through the same bridge that carries internal links, and the viewer
calls the `builderFormSubmit` Edge Function. The function stores the answer in
`public.builder_form_submissions` (migration
`20261121130000_builder_form_submissions.sql`, applied with the Management API
call above) and emails the site owner through Resend. A submission is stored even
when email delivery fails; the row keeps `notification_error` for the editor to
show.

- Settings live in `project_json.formSettings`: a site-wide default under
  **App settings → Forms & newsletters**, plus per-form overrides set when a form
  is selected on the canvas. Form blocks carry `data-form-id` (and
  `data-form-type="newsletter"` where relevant) so the published page can match
  the settings; any other form gets an id the first time it is selected.
- Any button, link or block can send a form: select it and pick **Newsletter
  signup** or **Contact form** under **Button action** in the Design panel. Both
  actions are always offered; if the page has no form block of that kind yet,
  picking it adds the standard block and points the button at it. The choice is
  saved as `data-form-submit="<form id>"`, so the published site sends that form
  when the element is clicked, even when the fields live further down the page.
- Form blocks come in two shapes: the classic palette blocks use a real
  `<form>`, while the premium templates build the same card from `<div>`s. Both
  are detected, tagged with `data-form-id`/`data-form-type` when the canvas
  loads, and submitted through their send control.
- Newsletter signups are deduplicated per site and email address; regular
  messages are never deduplicated.
- The owner reads and deletes submissions in the editor's **Responses** panel.
- Email delivery needs two Supabase **function secrets** (the function runs in
  the Supabase project, so Base44 secrets do not reach it):

| Secret | Value |
| --- | --- |
| `RESEND_API_KEY` | Resend API key with send permission |
| `FORMS_FROM_EMAIL` | Verified sender address, e.g. `forms@yourdomain.com` (defaults to `onboarding@resend.dev`) |

Without them the submission is still stored and the Responses panel says the
notification was not sent.

### Build triggers

`builderBuild` (Edge Function) dispatches the compiler repository:

| Target | `repository_dispatch` event | Payload |
| --- | --- | --- |
| Mobile | `build_app` | `target_url`, `app_name`, `project_id`, `build_id`, `callback_url`, optional `build_type: "zip"` + `zip_url` |
| Desktop | `build_desktop_app` | same fields plus `platforms: ["windows","macos","linux"]` |

Offline bundle mode zips `compiled_html` + `compiled_css` in the function,
uploads it to `builder-assets/offline-bundles/`, and passes `build_type: "zip"`
with the public `zip_url`.

The pipelines must listen for those two event types. Completion callbacks:

- Mobile: `https://<project>.supabase.co/functions/v1/mobile-build-complete`
  (also `/api/webhooks/mobile-build-complete` on Netlify)
- Desktop: `https://<project>.supabase.co/functions/v1/desktop-build-complete`
  (also `/api/webhooks/desktop-build-complete` on Netlify)

Both accept `{ project_id, status, artifact_urls }` (or `artifact_url` plus
`platform`). `status` is `completed`, `failed` or `building`; artifact keys are
`android`, `aab`, `ios`, `windows`, `macos`, `linux`. With
`BUILD_WEBHOOK_SECRET` set in the Supabase function secrets, the callback must
send it as `secret` or `x-webhook-secret`; without it, a callback is accepted
only while that target is `building`. Artifacts merge, so a single-platform
retry never erases the other downloads.

Deploy these functions after editing them (each bundles its own `_shared` copy):

```bash
for fn in builderBuild mobile-build-complete desktop-build-complete builderFormSubmit; do
  mkdir -p "/tmp/$fn"
  npx esbuild "supabase/functions/$fn/index.ts" --bundle --format=esm \
    --external:npm:* --outfile="/tmp/$fn/index.ts"
  curl -X POST "https://api.supabase.com/v1/projects/rvrhhmmvzqxlzhqqxmao/functions/deploy?slug=$fn" \
    -H "Authorization: Bearer $SUPABASE_ACCESS_TOKEN" \
    -F "metadata={\"name\":\"$fn\",\"slug\":\"$fn\",\"entrypoint_path\":\"index.ts\",\"verify_jwt\":false}" \
    -F "file=@/tmp/$fn/index.ts"
done
```

The uploaded file must be named `index.ts`: the API reads the multipart file field `file`, not a field named after the entrypoint.

## AI Builder

`/ai` is the prompt-to-app studio: describe a product and a Cloudflare Workers AI
coding agent writes a real, runnable web app (`index.html`, `styles.css`,
`app.js`), which the studio previews, lets you iterate on in plain English, and
exports as a single HTML file.

| Route | What it does |
| --- | --- |
| `/ai` | Prompt composer, starter ideas and the signed-in user's AI apps. |
| `/ai/:id` | Full-screen studio: chat, sandboxed live preview, source viewer, console. |

### How it runs

- `supabase/functions/aiBuilder` performs **one model step per request**. The
  browser owns the agent loop (`src/lib/aiBuilder.js`): it applies the model's
  `write_file` / `replace_in_file` / `read_file` / `list_files` / `delete_file`
  calls to the project files, streams each file into the preview, and stops when
  the model calls `finish`. Keeping each request to a single inference call stays
  inside the Edge Function wall-clock limit, and `replace_in_file` keeps small
  edits fast.
- The model list lives in `supabase/functions/_shared/aiBuilderAgent.ts`
  (`@cf/google/gemma-4-26b-a4b-it` first, Mistral Small as the fallback). Models
  must support function calling and be available on the account's Workers plan.
- The preview assembles the files into one document and renders it in a frame
  sandboxed without `allow-same-origin`. Generated code cannot touch the app's
  session; runtime errors and `console.error` are reported to the studio's
  console, and `localStorage` calls are persisted by the parent per project.

### Credentials

The function runs in Supabase, so the Cloudflare values must be **Supabase
function secrets** (Base44 app secrets do not reach the running backend):

```bash
supabase secrets set --project-ref rvrhhmmvzqxlzhqqxmao \
  CLOUDFLARE_ACCOUNT_ID=... CLOUDFLARE_AI_TOKEN=...
```

The token needs Workers AI read/run access on that account.

**Workers plan:** Workers AI on the Workers *Free* plan includes 10,000 neurons
per day for the whole account. A full app build costs several times that, so the
studio needs the **Workers Paid** plan on the Cloudflare account. When the daily
allocation runs out the function answers `402` with `code: "quota"` and the
studio shows an upgrade link instead of a raw provider error.

The studio also asks the function for the live state (`mode: "status"` — a
one-token probe of the account) when it opens: an exhausted account shows a
banner with **Check again** and the upgrade link, and it clears as soon as the
probe answers. Cloudflare's free daily reset at 00:00 UTC is unreliable — an
account can stay blocked for a day or more after the documented reset
(`cloudflare-docs#34137`) — so the paid plan is the real fix.

**Model picker:** the studio's model menu offers the product line-up — Base 1,
DeepSeek V4 Pro, Kimi K2.7 Code, DeepSeek V4.1 Flash and Qwen 3.8 27B — and
sends the choice as `model` with every step (plan, build, repair, continue).
Availability is per account: DeepSeek V4 Pro (`deepseek-v4-pro-0813`) and Kimi
K2.7 Code were retired on 2026-11-20 (HTTP 410), Base 1 is not offered on this
account (HTTP 400) and DeepSeek V4.1 Flash needs the Workers Paid plan (HTTP
403), so those entries are disabled in the picker. Qwen 3.8 27B is the default,
and a step whose model cannot be called falls back through Gemma 4 and Mistral
Small 3.1. Thinking is turned off (`chat_template_kwargs.enable_thinking`) for
Gemma 4 and Qwen 3.8 so a step answers inside the function's wall clock.

Deploy the function after changing it (it bundles `_shared`, so it must be
redeployed alone):

```bash
npx esbuild supabase/functions/aiBuilder/index.ts --bundle --format=esm \
  --external:npm:* --outfile=/tmp/aiBuilder/index.ts
curl -X POST "https://api.supabase.com/v1/projects/rvrhhmmvzqxlzhqqxmao/functions/deploy?slug=aiBuilder" \
  -H "Authorization: Bearer $SUPABASE_ACCESS_TOKEN" \
  -F 'metadata={"name":"aiBuilder","slug":"aiBuilder","entrypoint_path":"index.ts","verify_jwt":false}' \
  -F "file=@/tmp/aiBuilder/index.ts"
```

### Data

`supabase/migrations/20261128120000_ai_projects.sql` creates
`public.ai_projects` (`id`, `user_id`, `name`, `prompt`, `files` jsonb,
`messages` jsonb, `model`, timestamps) with owner-only RLS. Apply it with the
Management API call used for the builder migrations above.

## Multi-tenant runtime

The generated-app platform that sits beside the AI builder. Nothing here runs
inside the Vite app: the pieces are standalone packages, an Edge Function
gateway and a Cloudflare Worker.

| Piece | Path | What it is |
| --- | --- | --- |
| Schema | `supabase/migrations/20261129120000_multitenant_runtime.sql` | `apps`, `domains`, `deployments`, `app_users`, `app_records`, public `app-uploads` bucket. RLS on; `app_users`/`app_records` have no policies, so only the service-role gateway reads them. |
| Gateway | `supabase/functions/runtime` | `/api/v1/runtime/*` — entities, auth, storage upload URL, AI. Every query is scoped with `.eq('app_id', …)`. |
| Domains | `supabase/functions/appDomains` + `services/customDomains.ts` | `/api/v1/apps/:appId/domains` through Cloudflare for SaaS. |
| SDK | `packages/app-sdk` (`@yourbuilder/sdk`) | Unified client + SSR helpers for entities, auth, storage and AI. |
| Template | `templates/tanstack-app` | TanStack Start starter generated apps are based on. |
| Router | `cloudflare/edge-router` | Host → app lookup in KV, static assets from R2, SSR through the dispatch namespace. |

`netlify.toml` rewrites `/api/v1/runtime/*` and `/api/v1/apps/:appId/domains*`
to the two Edge Functions, so the gateway is reachable from the deployed site.

### End-user auth

End-user JWTs (`_shared/runtimeAuth.ts`, HS256) are signed with
`RUNTIME_JWT_SECRET` (falls back to the service-role key) and must carry the same
`appId` as the request's `X-App-Id` header. Per-app `auth_config` flags:
`publicSignup` (default `true`), `requireAuth`, `publicWrites`.

### Secrets for domains

Set these as **Supabase function secrets** (the functions run in the Supabase
project, so Base44 app secrets do not reach them):

| Secret | Value |
| --- | --- |
| `CF_ACCOUNT_ID` | Cloudflare account id (falls back to `CLOUDFLARE_ACCOUNT_ID`) |
| `CF_API_TOKEN` | Token with SSL and Workers KV write access |
| `CF_ZONE_ID` | Zone of the domain used for custom hostnames |
| `CF_KV_NAMESPACE_ID` | KV namespace `yourbuilder-domains` (`77b1d761bb2c45ee987219bdf7e3d56f`) |

Without all four the domain endpoints answer 500 with the missing names; the
rest of the gateway works without them.

### Deploying the edge router

The worker in `cloudflare/edge-router` is deployed with its own `wrangler.toml`;
`API_BASE_URL` there must point at the runtime gateway
(`https://rvrhhmmvzqxlzhqqxmao.supabase.co/functions/v1/runtime`).

```bash
cd cloudflare/edge-router
npx wrangler kv namespace list            # confirm KV_DOMAINS id
npx wrangler deploy                       # publishes yourbuilder-edge-router
```

It is deployed at `https://yourbuilder-edge-router.edusoft-linda.workers.dev`
(version `yourbuilder-edge-router`). With no KV route it answers
`404 No app is connected to this domain.`, which is the expected empty state.
`CF_ACCOUNT_ID`, `CF_API_TOKEN` and `CF_KV_NAMESPACE_ID` are set as Supabase
function secrets; **`CF_ZONE_ID` still has to be added** — it is the Cloudflare
zone of the domain custom hostnames will live under, and the domain endpoints
answer 500 until it is set.

Two bindings are declared but commented out in `wrangler.toml` because they need
account features that are not enabled yet:

- **R2** (`R2_BUILDS`) — static build assets. Enable R2 in the dashboard, run
  `npx wrangler r2 bucket create yourbuilder-builds`, then uncomment the block.
- **Workers for Platforms** (`DISPATCHER`) — per-app SSR workers. Requires the
  paid Workers for Platforms add-on; create the namespace with
  `npx wrangler dispatch-namespace create yourbuilder-apps`, then uncomment.

The router deploys and answers without either binding: it serves KV lookups and
returns a clear error for builds and SSR until they are enabled.

### Template

`templates/tanstack-app` is a normal Vite + TanStack Start app and is not part of
the root build:

```bash
cd templates/tanstack-app
npm install
npm run typecheck
npm run build
```

It depends on `@yourbuilder/sdk` through `file:../../packages/app-sdk`, so
install from inside `templates/tanstack-app` (the lockfile is committed). It
reads its gateway URL and app id from `src/runtimeConfig.ts`; TanStack Query
suspense is disabled in the router's `QueryClient` because suspense broke SSR
rendering of the list routes.

## Publish Your Changes

After pushing your changes to git, open the Base44 dashboard and publish the app:

```bash
base44 dashboard open
```

This repo syncs to Base44 through git, so publish from the dashboard rather than `base44 deploy` — a CLI deploy ships your local tree directly, bypassing the sync, and the deployed state silently diverges from the repo.

## Docs & Support

GitHub integration: [https://docs.base44.com/developers/app-code/local-development/github](https://docs.base44.com/developers/app-code/local-development/github)

Local development: [https://docs.base44.com/developers/backend/overview/local-dev/local-development-overview](https://docs.base44.com/developers/backend/overview/local-dev/local-development-overview)

Support: [https://app.base44.com/support](https://app.base44.com/support)
