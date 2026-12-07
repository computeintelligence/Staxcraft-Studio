import { serve } from '../_shared/serve.ts';
import { createClient } from 'npm:@supabase/supabase-js@2';
import {
  DomainError,
  addCustomDomain,
  domainConfigFromEnv,
  removeCustomDomain,
  syncDomainStatus,
} from '../../../services/customDomains.ts';

/**
 * REST endpoints for /api/v1/apps/:appId/domains (platform owners only).
 *
 *   GET    .../domains               list
 *   POST   .../domains               { hostname }  add
 *   POST   .../domains/:id/sync      poll Cloudflare, update status and routing
 *   DELETE .../domains/:id           remove
 *
 * The caller's Supabase session JWT is verified, then the app must belong to them.
 */

const json = (body: unknown, status = 200) => Response.json(body, { status });

serve(async (req) => {
  const url = Deno.env.get('SUPABASE_URL') || '';
  const key = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';
  const db = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });

  const match = /\/apps\/([0-9a-f-]{36})\/domains(?:\/([0-9a-f-]{36})(\/sync)?)?\/?$/i.exec(new URL(req.url).pathname);
  if (!match) return json({ error: 'Not found.' }, 404);
  const [, appId, domainId, sync] = match;

  const token = /^Bearer\s+(.+)$/i.exec(req.headers.get('authorization') || '')?.[1] || '';
  const { data: auth } = token ? await db.auth.getUser(token) : { data: { user: null } };
  if (!auth.user) return json({ error: 'Please sign in to continue.' }, 401);

  const { data: app } = await db.from('apps').select('id, owner_id').eq('id', appId).maybeSingle();
  if (!app || app.owner_id !== auth.user.id) return json({ error: 'App not found.' }, 404);

  try {
    if (!domainId && req.method === 'GET') {
      const { data, error } = await db.from('domains').select('*').eq('app_id', appId).order('created_at');
      if (error) throw new DomainError(error.message, 500);
      return json({ data });
    }

    const config = domainConfigFromEnv((name) => Deno.env.get(name));

    if (!domainId && req.method === 'POST') {
      const body = await req.json().catch(() => ({}));
      return json({ data: await addCustomDomain(db, config, appId, String(body.hostname || '')) }, 201);
    }

    if (domainId) {
      // The domain must belong to this app, otherwise one owner could touch another's.
      const { data: domain } = await db.from('domains').select('id').eq('id', domainId).eq('app_id', appId).maybeSingle();
      if (!domain) return json({ error: 'Domain not found.' }, 404);

      if (sync && req.method === 'POST') return json({ data: await syncDomainStatus(db, config, domainId) });
      if (!sync && req.method === 'DELETE') {
        await removeCustomDomain(db, config, domainId);
        return json({ data: { id: domainId } });
      }
    }
    return json({ error: 'Method not allowed.' }, 405);
  } catch (error) {
    if (error instanceof DomainError) return json({ error: error.message }, error.status);
    throw error;
  }
});
