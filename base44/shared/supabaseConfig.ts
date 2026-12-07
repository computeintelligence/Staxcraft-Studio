/**
 * Optional Supabase connection for codebase builds. Only the public project URL
 * and the public anon (publishable) key are accepted: a service role key would
 * hand every end user full database access, because the key ships inside the
 * compiled app.
 */
const SUPABASE_URL_RE = /^https:\/\/[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.supabase\.(?:co|in)$/i;
const JWT_RE = /^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/;
const PUBLISHABLE_RE = /^sb_publishable_[A-Za-z0-9_-]{10,}$/;

/** A canonical Supabase project origin, or an empty string when malformed. */
export function normalizeSupabaseUrl(value: unknown): string {
  const raw = String(value || '').trim();
  if (!raw || raw.length > 300 || !SUPABASE_URL_RE.test(raw)) return '';
  try {
    const url = new URL(raw);
    if (url.protocol !== 'https:' || url.username || url.password || url.pathname !== '/') return '';
    return url.origin;
  } catch {
    return '';
  }
}

function decodeSegment(segment: string): Record<string, unknown> | null {
  try {
    const padded = segment.replace(/-/g, '+').replace(/_/g, '/');
    const text = atob(padded + '='.repeat((4 - (padded.length % 4)) % 4));
    return JSON.parse(text);
  } catch {
    return null;
  }
}

/** The role a Supabase JWT key is issued for, when it is one. */
export function keyRole(value: string): string {
  if (!JWT_RE.test(value)) return '';
  const payload = decodeSegment(value.split('.')[1]);
  const role = payload && typeof payload.role === 'string' ? payload.role : '';
  return role.toLowerCase();
}

/** The public anon key is a JWT for the anon role, or a publishable key. */
export function normalizeAnonKey(value: unknown): string {
  const raw = String(value || '').trim();
  if (!raw || raw.length > 1200) return '';
  if (PUBLISHABLE_RE.test(raw)) return raw;
  return keyRole(raw) === 'anon' ? raw : '';
}

export function looksLikeSecretKey(value: unknown): boolean {
  const raw = String(value || '').trim();
  return /^sb_secret_/i.test(raw) || keyRole(raw) === 'service_role';
}

/**
 * Empty when the pair is usable, otherwise the message shown to the user.
 * Leaving both fields blank keeps the build exactly as it was.
 */
export function supabaseIssue(url: unknown, key: unknown): string {
  const rawUrl = String(url || '').trim();
  const rawKey = String(key || '').trim();
  if (!rawUrl && !rawKey) return '';
  if (!rawUrl) return 'Add the Supabase project URL that goes with this key.';
  if (!rawKey) return 'Add the public anon key for this Supabase project.';
  if (!normalizeSupabaseUrl(rawUrl)) {
    return 'The Supabase URL must be your project address, for example https://your-project.supabase.co.';
  }
  if (looksLikeSecretKey(rawKey)) {
    return 'That key is a service role or secret key. Only the public anon / publishable key can ship inside an app.';
  }
  if (!normalizeAnonKey(rawKey)) {
    return 'That is not a public anon key. Copy the anon / publishable key from your Supabase project settings.';
  }
  return '';
}