import { serve } from '../_shared/serve.ts';
import { createClient } from 'npm:@supabase/supabase-js@2';
import { hashPassword, signToken, verifyPassword, verifyToken, type RuntimeClaims } from '../_shared/runtimeAuth.ts';

/**
 * Multi-tenant runtime API gateway: /api/v1/runtime/*
 *
 * Every request names its tenant with `X-App-Id`. The gateway checks the app
 * exists, optionally verifies an end-user JWT whose `appId` matches, and scopes
 * EVERY query with `.eq('app_id', appId)`. It uses the service-role client, so
 * that scoping is the isolation boundary — never build a query without it.
 *
 *   GET    /entities/:entity               ?filter={"k":"v"}&sort=-created_at&limit=50&offset=0
 *   GET    /entities/:entity/:id
 *   POST   /entities/:entity               { ...data }
 *   PATCH  /entities/:entity/:id           { ...partial data }  (PUT is an alias)
 *   DELETE /entities/:entity/:id
 *   POST   /auth/register | /auth/login    { email, password, profile? }
 *   GET    /auth/me
 *   POST   /storage/upload-url             { filename, contentType }
 *   POST   /ai/complete                    { prompt, systemPrompt?, jsonSchema? }
 */

class HttpError extends Error {
  constructor(message: string, public status = 400) {
    super(message);
  }
}

const db = createClient(Deno.env.get('SUPABASE_URL') || '', Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '', {
  auth: { persistSession: false, autoRefreshToken: false },
});

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const ENTITY = /^[A-Za-z][A-Za-z0-9_-]{0,63}$/;
const FIELD = /^[A-Za-z_][A-Za-z0-9_]{0,63}$/;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const json = (body: unknown, status = 200) => Response.json(body, { status });

interface Context {
  appId: string;
  app: { id: string; auth_config: Record<string, unknown> };
  claims: RuntimeClaims | null;
}

/** requireAppContext: validates X-App-Id and the optional end-user bearer token. */
async function requireAppContext(req: Request): Promise<Context> {
  const appId = (req.headers.get('x-app-id') || '').trim();
  if (!UUID.test(appId)) throw new HttpError('A valid X-App-Id header is required.', 400);

  const { data: app, error } = await db.from('apps').select('id, auth_config').eq('id', appId).maybeSingle();
  if (error) throw new HttpError('The app could not be loaded.', 500);
  if (!app) throw new HttpError('Unknown app.', 404);

  let claims: RuntimeClaims | null = null;
  const token = /^Bearer\s+(.+)$/i.exec(req.headers.get('authorization') || '')?.[1];
  if (token) {
    claims = await verifyToken(token);
    if (!claims) throw new HttpError('Your session is invalid or expired. Please sign in again.', 401);
    if (claims.appId !== appId) throw new HttpError('This session belongs to a different app.', 403);
  }
  return { appId, app, claims };
}

function requireUser(ctx: Context): RuntimeClaims {
  if (!ctx.claims) throw new HttpError('Please sign in to continue.', 401);
  return ctx.claims;
}

const view = (row: any) => ({
  id: row.id,
  ...row.data,
  owner_user_id: row.owner_user_id,
  created_at: row.created_at,
  updated_at: row.updated_at,
});

function cleanData(body: unknown): Record<string, unknown> {
  if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError('Send a JSON object.');
  // Reserved keys are columns, not data.
  const { id: _id, owner_user_id: _o, created_at: _c, updated_at: _u, ...data } = body as Record<string, unknown>;
  if (JSON.stringify(data).length > 256_000) throw new HttpError('That record is too large.', 413);
  return data;
}

// ---------------------------------------------------------------- entities

async function entities(req: Request, ctx: Context, parts: string[]) {
  const [entity, id] = parts;
  if (!entity || !ENTITY.test(entity)) throw new HttpError('Invalid entity name.');
  if (id && !UUID.test(id)) throw new HttpError('Invalid record id.');
  if (ctx.app.auth_config?.requireAuth === true) requireUser(ctx);

  const scoped = () => db.from('app_records').select('*').eq('app_id', ctx.appId).eq('entity', entity);
  const isAdmin = ctx.claims?.role === 'admin';

  async function loadOwned(recordId: string) {
    const { data, error } = await scoped().eq('id', recordId).maybeSingle();
    if (error) throw new HttpError(error.message, 500);
    if (!data) throw new HttpError('Record not found.', 404);
    if (data.owner_user_id && data.owner_user_id !== ctx.claims?.sub && !isAdmin) {
      throw new HttpError('You can only change your own records.', 403);
    }
    if (!data.owner_user_id && !ctx.claims && ctx.app.auth_config?.publicWrites !== true && !isAdmin) {
      throw new HttpError('Please sign in to continue.', 401);
    }
    return data;
  }

  if (req.method === 'GET' && !id) {
    const url = new URL(req.url);
    let query = scoped();
    const rawFilter = url.searchParams.get('filter');
    if (rawFilter) {
      let filter: unknown;
      try {
        filter = JSON.parse(rawFilter);
      } catch {
        throw new HttpError('filter must be valid JSON.');
      }
      if (!filter || typeof filter !== 'object' || Array.isArray(filter)) throw new HttpError('filter must be an object.');
      // JSONB containment (@>): { status: "open", tags: ["a"] } matches rows whose data contains it.
      query = query.contains('data', filter as Record<string, unknown>);
    }
    const sort = url.searchParams.get('sort') || '-created_at';
    const desc = sort.startsWith('-');
    const field = sort.replace(/^-/, '');
    if (!FIELD.test(field)) throw new HttpError('Invalid sort field.');
    const column = field === 'created_at' || field === 'updated_at' ? field : `data->>${field}`;
    const limit = Math.min(Math.max(parseInt(url.searchParams.get('limit') || '100', 10) || 100, 1), 500);
    const offset = Math.max(parseInt(url.searchParams.get('offset') || '0', 10) || 0, 0);
    const { data, error } = await query.order(column, { ascending: !desc }).range(offset, offset + limit - 1);
    if (error) throw new HttpError(error.message, 500);
    return json({ data: (data || []).map(view), limit, offset });
  }

  if (req.method === 'GET' && id) {
    const { data, error } = await scoped().eq('id', id).maybeSingle();
    if (error) throw new HttpError(error.message, 500);
    if (!data) throw new HttpError('Record not found.', 404);
    return json({ data: view(data) });
  }

  if (req.method === 'POST' && !id) {
    if (!ctx.claims && ctx.app.auth_config?.publicWrites !== true) requireUser(ctx);
    const { data, error } = await db
      .from('app_records')
      .insert({ app_id: ctx.appId, entity, owner_user_id: ctx.claims?.sub ?? null, data: cleanData(await req.json().catch(() => null)) })
      .select('*')
      .single();
    if (error) throw new HttpError(error.message, 500);
    return json({ data: view(data) }, 201);
  }

  if ((req.method === 'PATCH' || req.method === 'PUT') && id) {
    const existing = await loadOwned(id);
    const patch = cleanData(await req.json().catch(() => null));
    const { data, error } = await db
      .from('app_records')
      .update({ data: { ...existing.data, ...patch } })
      .eq('app_id', ctx.appId)
      .eq('entity', entity)
      .eq('id', id)
      .select('*')
      .single();
    if (error) throw new HttpError(error.message, 500);
    return json({ data: view(data) });
  }

  if (req.method === 'DELETE' && id) {
    await loadOwned(id);
    const { error } = await db.from('app_records').delete().eq('app_id', ctx.appId).eq('entity', entity).eq('id', id);
    if (error) throw new HttpError(error.message, 500);
    return json({ data: { id } });
  }

  throw new HttpError('Method not allowed.', 405);
}

// -------------------------------------------------------------------- auth

const publicUser = (u: any) => ({ id: u.id, email: u.email, role: u.role, profile: u.profile, created_at: u.created_at });

async function auth(req: Request, ctx: Context, parts: string[]) {
  const action = parts[0];

  if (action === 'me' && req.method === 'GET') {
    const claims = requireUser(ctx);
    const { data } = await db.from('app_users').select('*').eq('app_id', ctx.appId).eq('id', claims.sub).maybeSingle();
    if (!data) throw new HttpError('Your account no longer exists.', 401);
    return json({ data: { user: publicUser(data) } });
  }

  if ((action === 'register' || action === 'login') && req.method === 'POST') {
    const body = await req.json().catch(() => ({}));
    const email = String(body.email || '').trim().toLowerCase();
    const password = String(body.password || '');
    if (!EMAIL.test(email)) throw new HttpError('Enter a valid email address.');

    if (action === 'register') {
      if (ctx.app.auth_config?.publicSignup === false) throw new HttpError('Sign-ups are closed for this app.', 403);
      if (password.length < 8 || password.length > 200) throw new HttpError('Use a password of at least 8 characters.');
      const profile = body.profile && typeof body.profile === 'object' && !Array.isArray(body.profile) ? body.profile : {};
      const { data, error } = await db
        .from('app_users')
        // The role is never taken from the request: end users always start as "user".
        .insert({ app_id: ctx.appId, email, password_hash: await hashPassword(password), role: 'user', profile })
        .select('*')
        .single();
      if (error) {
        if (error.code === '23505') throw new HttpError('An account with that email already exists.', 409);
        throw new HttpError(error.message, 500);
      }
      const token = await signToken({ sub: data.id, appId: ctx.appId, role: data.role });
      return json({ data: { user: publicUser(data), token } }, 201);
    }

    const { data } = await db.from('app_users').select('*').eq('app_id', ctx.appId).eq('email', email).maybeSingle();
    // Verify even for unknown emails so response time does not reveal which accounts exist.
    const ok = await verifyPassword(password, data?.password_hash || 'pbkdf2$1$AAAA$AAAA');
    if (!data || !ok) throw new HttpError('Incorrect email or password.', 401);
    const token = await signToken({ sub: data.id, appId: ctx.appId, role: data.role });
    return json({ data: { user: publicUser(data), token } });
  }

  throw new HttpError('Not found.', 404);
}

// ----------------------------------------------------------------- storage

async function storage(req: Request, ctx: Context, parts: string[]) {
  if (parts[0] !== 'upload-url' || req.method !== 'POST') throw new HttpError('Not found.', 404);
  const claims = requireUser(ctx);
  const body = await req.json().catch(() => ({}));
  const name = String(body.filename || 'file').replace(/[^A-Za-z0-9._-]/g, '_').slice(-100) || 'file';
  const path = `${ctx.appId}/${claims.sub}/${crypto.randomUUID()}-${name}`;
  const { data, error } = await db.storage.from('app-uploads').createSignedUploadUrl(path);
  if (error || !data) throw new HttpError(error?.message || 'The upload could not be prepared.', 500);
  const { data: pub } = db.storage.from('app-uploads').getPublicUrl(path);
  return json({
    data: {
      uploadUrl: data.signedUrl,
      method: 'PUT',
      headers: { 'Content-Type': String(body.contentType || 'application/octet-stream') },
      publicUrl: pub.publicUrl,
      path,
    },
  });
}

// ---------------------------------------------------------------------- ai

async function ai(req: Request, ctx: Context, parts: string[]) {
  if (parts[0] !== 'complete' || req.method !== 'POST') throw new HttpError('Not found.', 404);
  requireUser(ctx); // metered platform resource: signed-in end users only
  const body = await req.json().catch(() => ({}));
  const prompt = String(body.prompt || '').trim();
  if (!prompt) throw new HttpError('Send a prompt.');
  if (prompt.length > 30_000) throw new HttpError('That prompt is too long.', 413);

  const account = Deno.env.get('CLOUDFLARE_ACCOUNT_ID') || Deno.env.get('CF_ACCOUNT_ID') || '';
  const token = Deno.env.get('CLOUDFLARE_AI_TOKEN') || Deno.env.get('CF_API_TOKEN') || '';
  if (!account || !token) throw new HttpError('AI is not configured for this platform.', 503);

  const payload: Record<string, unknown> = {
    messages: [
      ...(body.systemPrompt ? [{ role: 'system', content: String(body.systemPrompt).slice(0, 10_000) }] : []),
      { role: 'user', content: prompt },
    ],
    max_tokens: 1500,
  };
  if (body.jsonSchema && typeof body.jsonSchema === 'object') {
    payload.response_format = { type: 'json_schema', json_schema: body.jsonSchema };
  }
  const res = await fetch(
    `https://api.cloudflare.com/client/v4/accounts/${account}/ai/run/@cf/mistralai/mistral-small-3.1-24b-instruct`,
    { method: 'POST', headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }, body: JSON.stringify(payload) },
  );
  const out = await res.json().catch(() => null);
  if (!res.ok || out?.success === false) throw new HttpError(out?.errors?.[0]?.message || 'The AI request failed.', 502);
  const raw = out?.result?.response ?? out?.result?.choices?.[0]?.message?.content ?? '';
  const text = typeof raw === 'string' ? raw : JSON.stringify(raw);
  let parsed: unknown;
  if (payload.response_format) {
    try {
      parsed = typeof raw === 'string' ? JSON.parse(raw) : raw;
    } catch {
      parsed = undefined;
    }
  }
  return json({ data: { text, ...(parsed !== undefined ? { json: parsed } : {}) } });
}

// ------------------------------------------------------------------ router

serve(async (req) => {
  const path = new URL(req.url).pathname;
  const match = /\/runtime(\/[^?]*)?$/.exec(path);
  const parts = (match?.[1] || '').split('/').filter(Boolean).map(decodeURIComponent);
  const [area, ...rest] = parts;
  try {
    const ctx = await requireAppContext(req);
    if (area === 'entities') return await entities(req, ctx, rest);
    if (area === 'auth') return await auth(req, ctx, rest);
    if (area === 'storage') return await storage(req, ctx, rest);
    if (area === 'ai') return await ai(req, ctx, rest);
    return json({ error: 'Not found.' }, 404);
  } catch (error) {
    if (error instanceof HttpError) return json({ error: error.message }, error.status);
    throw error;
  }
});
