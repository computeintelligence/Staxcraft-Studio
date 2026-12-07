/**
 * Custom domains through Cloudflare for SaaS.
 *
 * Runtime-agnostic (plain fetch, no Deno/Node APIs) so it bundles into the
 * `appDomains` Edge Function and can also run in a Worker or Node script.
 * The Supabase client is injected; use the service-role client server-side.
 */

export type SslStatus = 'pending_validation' | 'active' | 'failed';

export interface DomainRow {
  id: string;
  app_id: string;
  hostname: string;
  cloudflare_hostname_id: string;
  ssl_status: SslStatus;
  verification_records: VerificationRecord[];
  created_at: string;
}

export interface VerificationRecord {
  kind: 'ownership' | 'ssl';
  type: string;
  name: string;
  value: string;
}

export interface DomainConfig {
  accountId: string;
  apiToken: string;
  zoneId: string;
  kvNamespaceId: string;
}

export class DomainError extends Error {
  constructor(message: string, public status = 400) {
    super(message);
  }
}

export function domainConfigFromEnv(get: (name: string) => string | undefined): DomainConfig {
  const config = {
    accountId: get('CF_ACCOUNT_ID') || get('CLOUDFLARE_ACCOUNT_ID') || '',
    apiToken: get('CF_API_TOKEN') || '',
    zoneId: get('CF_ZONE_ID') || '',
    kvNamespaceId: get('CF_KV_NAMESPACE_ID') || '',
  };
  const missing = Object.entries({
    CF_ACCOUNT_ID: config.accountId,
    CF_API_TOKEN: config.apiToken,
    CF_ZONE_ID: config.zoneId,
    CF_KV_NAMESPACE_ID: config.kvNamespaceId,
  })
    .filter(([, value]) => !value)
    .map(([name]) => name);
  if (missing.length) throw new DomainError(`Custom domains are not configured: set ${missing.join(', ')}.`, 503);
  return config;
}

const CF = 'https://api.cloudflare.com/client/v4';
const HOSTNAME = /^(?=.{4,253}$)([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/;

export function normalizeHostname(input: string): string {
  const host = String(input || '').trim().toLowerCase().replace(/^https?:\/\//, '').replace(/[/?#].*$/, '').replace(/\.$/, '');
  if (!HOSTNAME.test(host)) throw new DomainError('Enter a valid domain such as app.example.com.');
  return host;
}

async function cf(config: DomainConfig, path: string, init: RequestInit = {}) {
  let res: Response;
  try {
    res = await fetch(`${CF}${path}`, {
      ...init,
      headers: { Authorization: `Bearer ${config.apiToken}`, 'Content-Type': 'application/json', ...(init.headers || {}) },
    });
  } catch {
    throw new DomainError('Cloudflare could not be reached. Try again in a moment.', 502);
  }
  const text = await res.text();
  let body: any = null;
  try {
    body = text ? JSON.parse(text) : null;
  } catch {
    body = null;
  }
  if (!res.ok || (body && body.success === false)) {
    const message = body?.errors?.[0]?.message || `Cloudflare answered ${res.status}.`;
    throw new DomainError(message, res.status === 404 ? 404 : 502);
  }
  return body?.result;
}

export function statusFromCloudflare(result: any): SslStatus {
  const host = String(result?.status || '');
  const ssl = String(result?.ssl?.status || '');
  if (host === 'active' && ssl === 'active') return 'active';
  if (['blocked', 'deleted', 'moved'].includes(host)) return 'failed';
  if (['validation_timed_out', 'deactivating', 'deleted', 'issuance_timed_out'].includes(ssl)) return 'failed';
  return 'pending_validation';
}

export function recordsFromCloudflare(result: any): VerificationRecord[] {
  const records: VerificationRecord[] = [];
  const own = result?.ownership_verification;
  if (own?.name && own?.value) records.push({ kind: 'ownership', type: own.type || 'txt', name: own.name, value: own.value });
  const ssl = Array.isArray(result?.ssl?.validation_records) ? result.ssl.validation_records : [];
  for (const record of ssl) {
    const name = record.txt_name || record.cname;
    const value = record.txt_value || record.cname_target;
    if (name && value) records.push({ kind: 'ssl', type: record.txt_name ? 'txt' : 'cname', name, value });
  }
  return records;
}

export interface RouteMetadata {
  appId: string;
  activeDeploymentId: string | null;
  workerScriptName: string;
}

/** Writes the routing entry the edge router reads for this host. */
export async function putRoute(config: DomainConfig, hostname: string, meta: RouteMetadata) {
  await cf(config, `/accounts/${config.accountId}/storage/kv/namespaces/${config.kvNamespaceId}/values/${encodeURIComponent(hostname)}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'text/plain' },
    body: JSON.stringify(meta),
  });
}

export async function deleteRoute(config: DomainConfig, hostname: string) {
  try {
    await cf(config, `/accounts/${config.accountId}/storage/kv/namespaces/${config.kvNamespaceId}/values/${encodeURIComponent(hostname)}`, {
      method: 'DELETE',
    });
  } catch (error) {
    if ((error as DomainError).status !== 404) throw error;
  }
}

async function loadApp(db: any, appId: string) {
  const { data, error } = await db
    .from('apps')
    .select('id, worker_script_name, active_deployment_id')
    .eq('id', appId)
    .maybeSingle();
  if (error) throw new DomainError(error.message, 500);
  if (!data) throw new DomainError('App not found.', 404);
  return data;
}

async function loadDomain(db: any, domainId: string) {
  const { data, error } = await db.from('domains').select('*').eq('id', domainId).maybeSingle();
  if (error) throw new DomainError(error.message, 500);
  if (!data) throw new DomainError('Domain not found.', 404);
  return data as DomainRow;
}

export async function addCustomDomain(db: any, config: DomainConfig, appId: string, hostname: string): Promise<DomainRow> {
  const host = normalizeHostname(hostname);
  const app = await loadApp(db, appId);

  const existing = await db.from('domains').select('id').eq('hostname', host).maybeSingle();
  if (existing.data) throw new DomainError('That domain is already connected to an app.', 409);

  const result = await cf(config, `/zones/${config.zoneId}/custom_hostnames`, {
    method: 'POST',
    body: JSON.stringify({ hostname: host, ssl: { method: 'txt', type: 'dv' } }),
  });

  const { data, error } = await db
    .from('domains')
    .insert({
      app_id: appId,
      hostname: host,
      cloudflare_hostname_id: result.id,
      ssl_status: statusFromCloudflare(result),
      verification_records: recordsFromCloudflare(result),
    })
    .select('*')
    .single();
  if (error) {
    // Do not leave an orphaned hostname at Cloudflare when the insert fails.
    await cf(config, `/zones/${config.zoneId}/custom_hostnames/${result.id}`, { method: 'DELETE' }).catch(() => {});
    throw new DomainError(error.message, 500);
  }

  await putRoute(config, host, {
    appId,
    activeDeploymentId: app.active_deployment_id,
    workerScriptName: app.worker_script_name,
  });
  return data as DomainRow;
}

export async function syncDomainStatus(db: any, config: DomainConfig, domainId: string): Promise<DomainRow> {
  const domain = await loadDomain(db, domainId);
  const result = await cf(config, `/zones/${config.zoneId}/custom_hostnames/${domain.cloudflare_hostname_id}`);
  const status = statusFromCloudflare(result);
  const records = recordsFromCloudflare(result);

  const { data, error } = await db
    .from('domains')
    .update({ ssl_status: status, verification_records: records.length ? records : domain.verification_records })
    .eq('id', domainId)
    .select('*')
    .single();
  if (error) throw new DomainError(error.message, 500);

  if (status === 'active') {
    const app = await loadApp(db, domain.app_id);
    await putRoute(config, domain.hostname, {
      appId: domain.app_id,
      activeDeploymentId: app.active_deployment_id,
      workerScriptName: app.worker_script_name,
    });
  }
  return data as DomainRow;
}

export async function removeCustomDomain(db: any, config: DomainConfig, domainId: string): Promise<void> {
  const domain = await loadDomain(db, domainId);
  if (domain.cloudflare_hostname_id) {
    try {
      await cf(config, `/zones/${config.zoneId}/custom_hostnames/${domain.cloudflare_hostname_id}`, { method: 'DELETE' });
    } catch (error) {
      if ((error as DomainError).status !== 404) throw error;
    }
  }
  await deleteRoute(config, domain.hostname);
  const { error } = await db.from('domains').delete().eq('id', domainId);
  if (error) throw new DomainError(error.message, 500);
}

/** Re-publishes KV routing for the app's default host and every connected domain (call after a deployment goes live). */
export async function refreshAppRoutes(db: any, config: DomainConfig, appId: string, defaultHost?: string) {
  const app = await loadApp(db, appId);
  const meta = { appId, activeDeploymentId: app.active_deployment_id, workerScriptName: app.worker_script_name };
  const { data } = await db.from('domains').select('hostname, ssl_status').eq('app_id', appId);
  const hosts = (data || []).filter((d: any) => d.ssl_status === 'active').map((d: any) => d.hostname);
  if (defaultHost) hosts.push(defaultHost.toLowerCase());
  await Promise.all(hosts.map((host: string) => putRoute(config, host, meta)));
}
