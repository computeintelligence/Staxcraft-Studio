import type {
  AppConfig,
  AppUser,
  AuthResult,
  CompleteInput,
  CompleteResult,
  EntityRecord,
  Filters,
  HeadersLike,
  ListOptions,
  UploadResult,
} from './types';

export class SdkError extends Error {
  constructor(message: string, public status: number) {
    super(message);
    this.name = 'SdkError';
  }
}

const TOKEN_COOKIE = 'yb_token';

function readHeader(headers: HeadersLike | undefined, name: string): string {
  if (!headers) return '';
  if (typeof (headers as Headers).get === 'function') return (headers as Headers).get(name) || '';
  const hit = Object.entries(headers as Record<string, unknown>).find(([k]) => k.toLowerCase() === name);
  const value = hit?.[1];
  return Array.isArray(value) ? value.join('; ') : typeof value === 'string' ? value : '';
}

function cookieValue(cookie: string, name: string): string {
  for (const part of cookie.split(';')) {
    const [k, ...v] = part.trim().split('=');
    if (k === name) return decodeURIComponent(v.join('='));
  }
  return '';
}

export function createApp(config: AppConfig) {
  if (!config.appId) throw new Error('@yourbuilder/sdk: appId is required.');
  if (!config.apiBaseUrl) throw new Error('@yourbuilder/sdk: apiBaseUrl is required.');
  const base = config.apiBaseUrl.replace(/\/+$/, '');
  const doFetch = config.fetch || ((...args: Parameters<typeof fetch>) => fetch(...args));
  const isBrowser = typeof document !== 'undefined';

  /** Bearer token: forwarded Authorization header, then the auth cookie (SSR or browser). */
  function getToken(): string {
    // A token starts with a non-space, so the whitespace cannot backtrack (ReDoS guard).
    const forwarded = /^Bearer\s+(\S.*)$/i.exec(readHeader(config.serverHeaders, 'authorization'))?.[1];
    if (forwarded) return forwarded;
    const cookie = isBrowser ? document.cookie : readHeader(config.serverHeaders, 'cookie');
    return cookieValue(cookie, TOKEN_COOKIE);
  }

  function setToken(token: string | null) {
    if (!isBrowser) return;
    const secure = location.protocol === 'https:' ? '; Secure' : '';
    document.cookie = token
      ? `${TOKEN_COOKIE}=${encodeURIComponent(token)}; Path=/; Max-Age=${60 * 60 * 24 * 7}; SameSite=Lax${secure}`
      : `${TOKEN_COOKIE}=; Path=/; Max-Age=0; SameSite=Lax${secure}`;
  }

  async function request<T>(method: string, path: string, body?: unknown, query?: Record<string, string>): Promise<T> {
    const url = new URL(`${base}${path}`);
    for (const [k, v] of Object.entries(query || {})) url.searchParams.set(k, v);
    const headers: Record<string, string> = { 'X-App-Id': config.appId };
    const token = getToken();
    if (token) headers.Authorization = `Bearer ${token}`;
    if (body !== undefined) headers['Content-Type'] = 'application/json';

    let res: Response;
    try {
      res = await doFetch(url.toString(), { method, headers, body: body === undefined ? undefined : JSON.stringify(body) });
    } catch {
      throw new SdkError('The server could not be reached. Check your connection and try again.', 0);
    }
    const payload: any = await res.json().catch(() => null);
    if (!res.ok) throw new SdkError(payload?.error || `Request failed (${res.status}).`, res.status);
    return payload?.data as T;
  }

  function entity<T extends Record<string, unknown> = Record<string, unknown>>(name: string) {
    const root = `/entities/${encodeURIComponent(name)}`;
    return {
      list(filters?: Filters, options: ListOptions = {}): Promise<EntityRecord<T>[]> {
        const query: Record<string, string> = {};
        if (filters && Object.keys(filters).length) query.filter = JSON.stringify(filters);
        if (options.sort) query.sort = options.sort;
        if (options.limit !== undefined) query.limit = String(options.limit);
        if (options.offset !== undefined) query.offset = String(options.offset);
        return request<EntityRecord<T>[]>('GET', root, undefined, query);
      },
      get: (id: string) => request<EntityRecord<T>>('GET', `${root}/${encodeURIComponent(id)}`),
      create: (payload: Partial<T>) => request<EntityRecord<T>>('POST', root, payload),
      update: (id: string, payload: Partial<T>) => request<EntityRecord<T>>('PATCH', `${root}/${encodeURIComponent(id)}`, payload),
      delete: (id: string) => request<{ id: string }>('DELETE', `${root}/${encodeURIComponent(id)}`),
    };
  }

  const auth = {
    async register(input: { email: string; password: string; profile?: Record<string, unknown> }): Promise<AuthResult> {
      const result = await request<AuthResult>('POST', '/auth/register', input);
      setToken(result.token);
      return result;
    },
    async login(input: { email: string; password: string }): Promise<AuthResult> {
      const result = await request<AuthResult>('POST', '/auth/login', input);
      setToken(result.token);
      return result;
    },
    async logout(): Promise<void> {
      setToken(null);
    },
    /** Returns the signed-in user, or null when signed out or the session expired. Works in SSR `beforeLoad`. */
    async me(): Promise<AppUser | null> {
      if (!getToken()) return null;
      try {
        return (await request<{ user: AppUser }>('GET', '/auth/me')).user;
      } catch (error) {
        if (error instanceof SdkError && (error.status === 401 || error.status === 403)) {
          setToken(null);
          return null;
        }
        throw error;
      }
    },
  };

  const storage = {
    /** Gets a signed upload URL from the gateway, then sends the file straight to storage. */
    async upload(file: Blob & { name?: string }): Promise<UploadResult> {
      const target = await request<{ uploadUrl: string; method: string; headers: Record<string, string>; publicUrl: string; path: string }>(
        'POST',
        '/storage/upload-url',
        { filename: file.name || 'file', contentType: file.type || 'application/octet-stream' },
      );
      const res = await doFetch(target.uploadUrl, { method: target.method, headers: target.headers, body: file });
      if (!res.ok) throw new SdkError(`The upload failed (${res.status}).`, res.status);
      return { url: target.publicUrl, path: target.path };
    },
  };

  const ai = {
    complete: <T = unknown>(input: CompleteInput) => request<CompleteResult<T>>('POST', '/ai/complete', input),
  };

  return { config, db: { entity }, auth, storage, ai };
}

export type AppClient = ReturnType<typeof createApp>;
