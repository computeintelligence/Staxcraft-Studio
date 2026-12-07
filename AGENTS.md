# AGENTS.md

## Project Context

This is a Base44 app repository. Treat it as user-owned application code, keep changes focused on the user's request, and preserve existing project conventions.

Start with `README.md` for local setup, environment variables, and publish workflow.

## Base44 References

- CLI overview: https://docs.base44.com/developers/references/cli/get-started/overview.md
- Agent skills: https://docs.base44.com/developers/backend/overview/skills.md

If your agent supports Agent Skills, install or update Base44 skills before Base44-specific work:

```bash
npx skills add base44/skills
```

## Key Files

- `src/`: frontend application source.
- `src/api/base44Client.js`: frontend Base44 SDK client.
- `vite.config.js`: Vite config and Base44 Vite plugin setup.
- `.env.local`: local-only environment values; never commit secrets.

## Supabase Edge Functions

The backend runs as Supabase Edge Functions in `supabase/functions/` (project `rvrhhmmvzqxlzhqqxmao`, kept in `supabase/config.toml`). Functions import shared code from `supabase/functions/_shared`, so the Supabase CLI cannot deploy them as-is: bundle each `index.ts` with esbuild (`--bundle --format=esm --external:npm:*`) and upload the single file to `POST https://api.supabase.com/v1/projects/<ref>/functions/deploy?slug=<slug>` as a multipart `metadata`/`index.ts` body, authorised with `SUPABASE_ACCESS_TOKEN`. That token needs the `edge_functions_write` scope. Every function bundles its own copy of `_shared`, so after editing shared code redeploy every function that imports it.

### Visual app builder

- `builder_projects` (migration `supabase/migrations/20261121120000_builder_projects.sql`) backs `/builder`, `/builder/:id` and the public `/site/:slug` viewer. Writes are owner-only; published rows are publicly readable.
- `builder-assets` is the public Storage bucket for editor uploads and offline ZIP bundles.
- `builderBuild` dispatches `build_app` (mobile) or `build_desktop_app` (desktop) with `target_url`, `app_name`, `project_id`, `build_id` and `callback_url`; offline mode adds `build_type: "zip"` and `zip_url`.
- Completion callbacks are `mobile-build-complete` and `desktop-build-complete` (hyphenated slugs; Netlify rewrites `/api/webhooks/*` to them). They require `BUILD_WEBHOOK_SECRET` when it is set, otherwise accept only a target that is still `building`.
- Deploying a function needs `-F "file=@<bundle>"` (not a field named after the entrypoint) plus the `metadata` field, and the uploaded file must be named `index.ts`; otherwise the API returns "Entrypoint path does not exist".
- The GrapesJS canvas is a lazy chunk. The editor shell is React-owned: `BlockPalette`, `MediaPanel` and `TemplateGallery` are normal components, while `StyleManager`, `SelectorManager` and `LayerManager` mount into React divs via their `appendTo` options. Do not render the default BlockManager palette (no `blockManager.appendTo`); palette drags use `BlockManager.startDrag(block, nativeEvent)` and clicks append via `editor.addComponents`.
- `builderTemplates.js` is the registry for twenty-seven complete starting pages: twenty-one premium templates in `src/lib/templates/` (Aurora, Maison, Nomad, Pulse, Aperture, Ember, Harbor, Atelier, Mosaic, Ledger, Keystone, Bloom, Vantage, Cadence, Northstar, Scholar, Marrow, Haven, Orbit, Verde, Petal) plus the classic six in `classic.js`. Add a new premium template as its own file exporting `{ id, name, tagline, category, accent, accentSoft?, dark?, preview, html, css }`, then import and list it before `...CLASSIC_TEMPLATES`. Shared `baseCss`/`img`/`avatar` helpers live in `src/lib/templates/shared.js`; photography comes from Unsplash's CDN, so pages need a network connection to show images. `createBuilderProject` accepts a `template` and seeds `compiled_html`/`compiled_css`; the editor's Templates tab swaps the canvas in place, closes the gallery and keeps the change undoable.
- Stock media: the Media panel's Stock tab searches free photos and videos straight from Wikimedia Commons (`src/lib/stockSearch.js`; no API key — the public API answers CORS with `Access-Control-Allow-Origin: *`), with a five-minute in-memory cache; the category chips are preset queries and an empty search uses a default theme per type. Commons only renders a fixed set of thumbnail widths (500, 640, 800, 1024, 1280…), so `thumbAt` may only swap to one of those, and its search API rate-limits bursts (429) — the debounce and cache keep normal use well under it. Each result carries the author and licence from `extmetadata`, shown on the tile hover, and the footer reminds users to credit the work before publishing. If Commons fails (offline, rate-limited) the panel falls back to the bundled sample catalog in `src/lib/stockMedia.js` (Unsplash photos, Mixkit videos) with a banner. Picking an item hotlinks it — nothing is uploaded — and swaps the source of a selected image/video, otherwise appends the element at the end of the page.
- Canvas styling: GrapesJS drops hand-written `style` attributes when the canvas re-renders, which silently flattened every template. `BuilderCanvas` therefore runs template, block and saved-page markup through `inlineStylesToClasses` (`src/lib/builderStyles.js`) before `setComponents`, and again in `snapshot()` before saving. Keep authoring templates with inline styles (with `clamp()` type and wrapping flex so they reflow on phones); the conversion is what preserves them across load and reload.
- Text formatting: the formatting controls are the React `TextToolbar` in the Design panel, not GrapesJS's floating toolbar (that one lives in the canvas hover layer, which hides as soon as the pointer leaves the canvas; `src/index.css` keeps `.gjs-rte-toolbar` hidden). `BuilderCanvas` listens to `rte:custom` for the enabled/active-action state, and `TextToolbar` runs `editor.RichTextEditor.run(name)`. GrapesJS stops editing on any mousedown in the parent document (`ComponentTextView.toggleEvents` binds `document` → `onDisable`), so the capture-phase mousedown guard in `BuilderCanvas` must keep `preventDefault()` **and** `stopPropagation()` for `.builder-rte-bar`.
- Links: the Link button in `TextToolbar` opens `LinkEditor` in the Design panel instead of GrapesJS's own `link` action, which only inserted an empty `<a href="">`. `normalizeHref` (`src/lib/builderLinks.js`) turns a page name (`visit`) into `/visit` and leaves URLs, `mailto:`, `tel:` and `#anchors` alone. The editor's mousedown guard only stops propagation for `.builder-link-editor` (no `preventDefault`), so the destination input takes focus while the canvas keeps its editing session; the selection range and anchor are captured when the editor opens, and applying ends the session (`component.trigger('disable')`) so the DOM edit reaches the component model that `snapshot()` saves.
- Published site: `/site/:slug/*` serves the published page for any sub-path, so a saved `/visit` link resolves instead of 404ing. The generated document injects a small bridge script that reports internal link clicks to the viewer with `postMessage`; the viewer routes to `/site/<slug>/<path>` and asks the frame to scroll to a section whose id matches. The frame is sandboxed without `allow-same-origin`, so the parent never reads its DOM — every interaction goes through messages.
- Forms: the published frame is sandboxed, so a form cannot call the backend itself. `PublishedSite`'s bridge reports `form-submit` messages to the viewer, which calls the `builderFormSubmit` Edge Function; the function stores the row in `builder_form_submissions` and emails the owner through Resend (`RESEND_API_KEY`, `FORMS_FROM_EMAIL` are Supabase function secrets). Settings live in `project_json.formSettings` — site default in App settings, per-form override in the Design panel — and are keyed by each form's `data-form-id`, so keep that attribute on form blocks.
- Button action: a selected button, link or block gets clickable action cards in the Design panel (`BuilderFormButton`) — one per form on the page, typed `newsletter` or `form` by `formTypeOf`, plus a card for either action the page does not have yet; picking that one appends the standard block and points the button at it. The pick is stored as `data-form-submit="<form id>"`; the published bridge submits that form on click, scrolls to it when its fields are empty, and restores the trigger's inner markup (not just its text) after the send. Sign-in cards (password inputs) are never submitted. The editor's Responses panel reads the table under owner-only RLS.
- Blank start: the New app dialog offers a `Blank page` card beside the templates. It creates the project with `project_json.blank = true` and empty `compiled_html`, and `BuilderCanvas` skips the `STARTER_HTML` fallback for that flag, so the editor opens an empty canvas. The flag disappears on the first save; saving still requires at least one block.
- Form detection: premium form templates are built from `<div>`s, not `<form>`, so `isFormRoot` (`BuilderCanvas`) treats the innermost container holding fields plus a send control (label matches `send|subscribe|join|submit|request|contact|book`) as a form; `markCanvasForms` tags it with `data-form-id`/`data-form-type` on frame load without marking the project dirty. `PublishedSite` looks up `[data-form-id]` (not just `form`) and intercepts a click on a div-built form's send control; password cards are skipped.
- Motion: the builder chrome animates through three classes in `src/index.css` — `.builder-panel` (a tab's content fades up when shown), `.builder-reveal` (inspector controls re-enter when the selection changes) and `.builder-scrim` (mobile overlay). Drop markers are themed inside the canvas frame (`CANVAS_FRAME_STYLE`), because GrapesJS renders them in the frame's own document, not the editor's. Templates get their entrance and hover motion from `baseCss` in `src/lib/templates/shared.js`; saved pages keep their compiled CSS, so only pages created or re-templated after the change animate.
- The Design panel maps GrapesJS's tokens: `--gjs-primary-color` is a **surface** (`gjs-one-bg`) and `--gjs-secondary-color` is **text** (`gjs-two-color`); swapping them paints light text on a near-black panel.
- `/builder/:id` renders full-screen outside `AppLayout`; `/builder` stays in the shell. Autosave saves 1.8s after the last canvas change, so avoid opening a real project just to inspect it.

### Build pipeline credentials

The mobile/desktop pipeline runs inside these Edge Functions, so it only sees its own project environment (`Deno.env`): values saved on the Application Secrets page belong to the Base44 backend and are not part of this runtime. `_shared/githubConfig.ts` resolves the runner from `GITHUB_TOKEN`/`GITHUB_OWNER`/`GITHUB_REPO` first, then from the GitHub account connected in Settings (`github_accounts`), with `app-compiler-template` as the repository fallback. `BUILD_WEBHOOK_SECRET` is optional here: without it, a completion callback is accepted only for a build that is still compiling and whose artifact is that build's own release asset. `repository_dispatch` rejects a top-level `ref` (422) and always runs the workflow from the default branch.

## Working Notes

- Use `base44 dev` as the default local development command when you need the local Base44 backend. It can run the backend and frontend together.
- When docs or code mention the frontend being started automatically, that usually means the Base44 project config includes `site.serveCommand`, for example `"serveCommand": "npm run dev"` in `base44/config.jsonc`.
- Use `npm run dev` only for frontend-only work against the hosted Base44 backend.
- Prefer the existing Base44 CLI workflow over adding new npm scripts for Base44-specific tasks.
- Reuse the existing SDK client and Vite plugin patterns before adding new Base44 integration paths.
- Run the relevant checks from `package.json` before finishing code changes.

## Multi-tenant runtime (generated apps)

- Migration `20261129120000_multitenant_runtime.sql` adds `apps`, `domains`, `deployments`, `app_users`, `app_records` (RLS on; `app_users`/`app_records` have no policies, so only the service-role gateway can reach them) and the public `app-uploads` bucket.
- `supabase/functions/runtime` is the `/api/v1/runtime/*` gateway (entities, auth, storage upload URL, AI). Every query is scoped with `.eq('app_id', …)`; end-user JWTs (`_shared/runtimeAuth.ts`, HS256, `RUNTIME_JWT_SECRET` or the service-role key) must carry the same `appId` as `X-App-Id`. `auth_config` flags: `publicSignup` (default true), `requireAuth`, `publicWrites`.
- `supabase/functions/appDomains` + `services/customDomains.ts` implement `/api/v1/apps/:appId/domains` (Cloudflare for SaaS + KV routing). Needs `CF_ACCOUNT_ID`, `CF_API_TOKEN`, `CF_ZONE_ID`, `CF_KV_NAMESPACE_ID` as Supabase function secrets. `netlify.toml` rewrites the `/api/v1/*` paths to these functions.
- `cloudflare/edge-router` (Worker), `packages/app-sdk` (`@yourbuilder/sdk`) and `templates/tanstack-app` are standalone and not part of the Vite app build.
- `aiBuilder` uses `_shared/tanstackPrompt.ts` when the request body has `template: "tanstack"`; the default prompt still drives the in-browser static preview (which cannot run TanStack Start).
- Deploy `runtime`, `appDomains` and `aiBuilder` with the bundling flow above; `.env.example` lists every variable.
