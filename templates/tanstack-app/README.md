# TanStack Start app template

TanStack Start + Vite + Tailwind, built for Cloudflare Workers for Platforms.

- `npm run dev` – local dev (set `APP_ID` / `API_BASE_URL` in `.env`).
- `npm run build` – `dist/client` (static assets → R2 `builds/{appId}/{deploymentId}/client/`) and `dist/server` (Worker bundle → dispatch namespace).
- Data, auth, uploads and AI go through `@yourbuilder/sdk`; never put Supabase keys in this app.
- Tenant context (`X-App-Id`, `X-Api-Base-Url`) is injected by `cloudflare/edge-router`.
