import { createClient } from 'npm:@supabase/supabase-js@2';

const URL_ = Deno.env.get('SUPABASE_URL') || '';
const SERVICE = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';
const ANON = Deno.env.get('SUPABASE_ANON_KEY') || '';
const TABLES = { Project:'projects', Build:'builds', DesktopBuild:'desktop_builds', BuilderProject:'builder_projects', AIProject:'ai_projects', GithubAccount:'github_accounts', Subscription:'subscriptions', User:'users' };
const now = () => new Date().toISOString();

function makeClient(key: string, token?: string) {
  return createClient(URL_, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    ...(token ? { global: { headers: { Authorization: `Bearer ${token}` } } } : {}),
  });
}

function unauthorized(): any {
  const error: any = new Error('Please sign in to continue.');
  error.status = 401;
  return error;
}

function bearer(req: Request) {
  const match = /^Bearer\s+(.+)$/i.exec(String(req.headers.get('authorization') || '').trim());
  return match ? match[1] : '';
}

function notFound(): any { const e: any = new Error('Not found'); e.status = 404; return e; }

function applyFilters(q: any, query: Record<string, any> = {}) {
  for (const [column, value] of Object.entries(query || {})) {
    if (value && typeof value === 'object' && Array.isArray((value as any).$in)) q = q.in(column, (value as any).$in);
    else if (value === null) q = q.is(column, null);
    else if (typeof value !== 'object') q = q.eq(column, value);
  }
  return q;
}

function entityApi(name: string, userId: string, client: any) {
  const table = TABLES[name] || name;
  return {
    async get(id: string) {
      const { data, error } = await client.from(table).select('*').eq('id', id).maybeSingle();
      if (error) throw error;
      if (!data) throw notFound();
      return data;
    },
    async filter(query: Record<string, any> = {}, options: Record<string, any> = {}) {
      const limit = options.limit ?? 50;
      const sort = String(options.sort || '-created_date');
      const desc = sort.startsWith('-');
      const column = sort.replace(/^-/, '');
      let q = applyFilters(client.from(table).select('*'), query).order(column, { ascending: !desc });
      const off = Number(options.skip ?? options.cursor ?? 0) || 0;
      q = q.range(off, off + limit - 1);
      const { data, error } = await q;
      if (error) throw error;
      return { items: data || [] };
    },
    async list(options: Record<string, any> = {}) { return this.filter({}, options); },
    async create(values: Record<string, any> = {}) {
      const row = { id: crypto.randomUUID(), created_date: now(), updated_date: now(), created_by_id: userId || null, ...values };
      const { data, error } = await client.from(table).insert(row).select().single();
      if (error) throw error;
      return data;
    },
    async bulkCreate(list: Record<string, any>[] = []) {
      if (!list.length) return [];
      const rows = list.map((values) => ({ id: crypto.randomUUID(), created_date: now(), updated_date: now(), created_by_id: userId || null, ...values }));
      const { data, error } = await client.from(table).insert(rows).select();
      if (error) throw error;
      return data || [];
    },
    async update(id: string, values: Record<string, any> = {}) {
      const { data, error } = await client.from(table).update({ ...values, updated_date: now() }).eq('id', id).select().single();
      if (error) throw error;
      return data;
    },
    async updateMany(query: Record<string, any> = {}, values: Record<string, any> = {}) {
      let q: any = client.from(table).update({ ...values, updated_date: now() });
      q = applyFilters(q, query);
      const { data, error } = await q.select();
      if (error) throw error;
      return data || [];
    },
    async delete(id: string) {
      const { error } = await client.from(table).delete().eq('id', id);
      if (error) throw error;
      return { id };
    },
  };
}

function integrationsFor(client: any) {
  return {
    Core: {
      async UploadPrivateFile({ file }: { file: File }) {
        const bucket = 'source-archives';
        const name = String(file?.name || 'upload.zip').replace(/[^\w.-]+/g, '_');
        const path = `${Date.now()}-${name}`;
        const { error } = await client.storage.from(bucket).upload(path, file, { upsert: true, contentType: file?.type || 'application/zip' });
        if (error) throw error;
        return { file_uri: `${bucket}/${path}` };
      },
      async CreateFileSignedUrl({ file_uri, expires_in }: { file_uri: string; expires_in?: number }) {
        const raw = String(file_uri || '').replace(/^.*\/object\/(?:public|sign)\/[^/]+\//, '');
        const parts = raw.split('/');
        const bucket = parts.length > 1 ? parts.shift()! : 'source-archives';
        const path = parts.join('/');
        if (path.startsWith('http')) return { signed_url: file_uri };
        const { data, error } = await client.storage.from(bucket).createSignedUrl(path, expires_in || 3600);
        if (error) throw error;
        return { signed_url: data.signedUrl };
      },
    },
  };
}

function buildEntities(userId: string, client: any) {
  const cache: Record<string, any> = {};
  return new Proxy({}, { get: (_t, name: string) => (cache[name] ||= entityApi(name, userId, client)) });
}

function buildClient(userId: string, email: string, client: any, service: any, appMetadata: Record<string, any> = {}) {
  return {
    entities: buildEntities(userId, client),
    auth: {
      me: async () => {
        if (!userId) throw unauthorized();
        return {
          id: userId,
          email,
          full_name: email ? email.split('@')[0] : 'Your workspace',
          role: 'user',
          // Set by the studio with the service role (the paid plan lives here),
          // never by the account holder.
          app_metadata: appMetadata,
        };
      },
    },
    asServiceRole: {
      entities: buildEntities('', service),
      integrations: integrationsFor(service),
    },
    integrations: integrationsFor(client),
    app: { getPublicSettings: async () => ({}) },
  };
}

/**
 * Authenticated caller: validates the Supabase JWT and queries with that user's
 * own token so the owner-only RLS policies decide what is visible. Anonymous
 * callers get the public key, which can read nothing.
 */
export async function createClientFromRequest(req: Request) {
  const token = bearer(req);
  const service = makeClient(SERVICE);
  let userId = '';
  let email = '';
  let appMetadata: Record<string, any> = {};
  if (token) {
    const { data, error } = await service.auth.getUser(token);
    if (!error && data.user) {
      userId = data.user.id;
      email = data.user.email || '';
      appMetadata = data.user.app_metadata || {};
    }
  }
  const client = makeClient(ANON || SERVICE, userId ? token : undefined);
  return buildClient(userId, email, client, service, appMetadata);
}

/** Webhooks and scheduled callbacks are not user requests; they run with service access. */
export function createServiceClient() {
  const service = makeClient(SERVICE);
  return buildClient('', '', service, service);
}

/**
 * Raw service-role client for work the entity shim does not cover, such as
 * uploading an offline bundle to storage and reading its public URL.
 */
export function serviceSupabase() {
  return makeClient(SERVICE);
}
