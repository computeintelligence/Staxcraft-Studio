/**
 * Edge dispatch worker.
 *
 *   host -> KV_DOMAINS -> { appId, activeDeploymentId, workerScriptName }
 *   /_build/* and /assets/*  -> R2_BUILDS  builds/{appId}/{deploymentId}/client{pathname}
 *   everything else          -> DISPATCHER.get(workerScriptName).fetch(request)
 *
 * Bindings are declared in wrangler.toml. Types are declared inline so the
 * worker needs no @cloudflare/workers-types install to read.
 */

interface KVNamespace {
  get(key: string, type: 'json'): Promise<unknown>;
}
interface R2ObjectBody {
  body: ReadableStream;
  httpEtag: string;
  size: number;
  httpMetadata?: { contentType?: string };
}
interface R2Bucket {
  get(key: string): Promise<R2ObjectBody | null>;
}
interface Fetcher {
  fetch(request: Request): Promise<Response>;
}
interface DispatchNamespace {
  get(name: string): Fetcher;
}

export interface Env {
  KV_DOMAINS: KVNamespace;
  /** Static build assets. Optional so the router deploys before R2 is enabled. */
  R2_BUILDS?: R2Bucket;
  /** Workers for Platforms dispatch namespace. Optional so the router deploys before WfP is enabled. */
  DISPATCHER?: DispatchNamespace;
  /** Public base URL of the runtime gateway, e.g. https://<ref>.supabase.co/functions/v1/runtime */
  API_BASE_URL: string;
  /** Optional: serve `{slug}.{PLATFORM_DOMAIN}` hosts with the same lookup (KV key is the full host). */
  PLATFORM_DOMAIN?: string;
}

interface Route {
  appId: string;
  activeDeploymentId: string | null;
  workerScriptName: string;
}

const STATIC_PREFIXES = ['/_build/', '/assets/'];
const IMMUTABLE = 'public, max-age=31536000, immutable';

const CONTENT_TYPES: Record<string, string> = {
  js: 'text/javascript; charset=utf-8',
  mjs: 'text/javascript; charset=utf-8',
  css: 'text/css; charset=utf-8',
  json: 'application/json',
  map: 'application/json',
  svg: 'image/svg+xml',
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  webp: 'image/webp',
  avif: 'image/avif',
  gif: 'image/gif',
  ico: 'image/x-icon',
  woff: 'font/woff',
  woff2: 'font/woff2',
  txt: 'text/plain; charset=utf-8',
};

const text = (message: string, status: number) =>
  new Response(message, { status, headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' } });

function isRoute(value: unknown): value is Route {
  const v = value as Route | null;
  return !!v && typeof v.appId === 'string' && typeof v.workerScriptName === 'string';
}

async function serveStatic(env: Env, route: Route, pathname: string): Promise<Response | null> {
  if (!route.activeDeploymentId) return null;
  // Reject traversal; keys are path-addressed inside one deployment's prefix.
  if (pathname.split('/').some((part) => part === '..' || part === '.')) return text('Bad request', 400);

  // R2 is an optional binding until it is enabled on the account, so a build
  // request must not crash the worker when it is missing.
  if (!env.R2_BUILDS) return text('Static assets are not enabled on this account yet.', 503);

  const key = `builds/${route.appId}/${route.activeDeploymentId}/client${pathname}`;
  const object = await env.R2_BUILDS.get(key);
  if (!object) return text('Not found', 404);

  const ext = pathname.split('.').pop()?.toLowerCase() || '';
  const headers = new Headers({
    'Content-Type': object.httpMetadata?.contentType || CONTENT_TYPES[ext] || 'application/octet-stream',
    'Cache-Control': IMMUTABLE,
    ETag: object.httpEtag,
    'X-Content-Type-Options': 'nosniff',
  });
  return new Response(object.body, { headers });
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const host = (request.headers.get('host') || url.host).toLowerCase().replace(/:\d+$/, '');

    let route: unknown;
    try {
      route = await env.KV_DOMAINS.get(host, 'json');
    } catch {
      return text('Routing is temporarily unavailable.', 503);
    }
    if (!isRoute(route)) return text('No app is connected to this domain.', 404);

    if ((request.method === 'GET' || request.method === 'HEAD') && STATIC_PREFIXES.some((p) => url.pathname.startsWith(p))) {
      const asset = await serveStatic(env, route, url.pathname);
      if (asset) return asset;
    }

    if (!route.workerScriptName) return text('This app has not been deployed yet.', 503);
    if (!env.DISPATCHER) return text('Workers for Platforms is not enabled on this account yet.', 503);

    // Always overwrite: a client must never be able to pick its own tenant.
    const headers = new Headers(request.headers);
    headers.set('X-App-Id', route.appId);
    headers.set('X-Api-Base-Url', env.API_BASE_URL);

    try {
      return await env.DISPATCHER.get(route.workerScriptName).fetch(new Request(request, { headers }));
    } catch {
      return text('This app is unavailable right now.', 502);
    }
  },
};
