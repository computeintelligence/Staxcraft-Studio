/** Mirrors the compiler's Supabase checks so mistakes show before a build starts. */
const SUPABASE_URL_RE = /^https:\/\/[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.supabase\.(?:co|in)$/i;
const JWT_RE = /^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/;

function keyRole(value) {
  if (!JWT_RE.test(value)) return '';
  try {
    const segment = value.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    const payload = JSON.parse(atob(segment + '='.repeat((4 - (segment.length % 4)) % 4)));
    return typeof payload?.role === 'string' ? payload.role.toLowerCase() : '';
  } catch {
    return '';
  }
}

/** Empty when the pair is usable, otherwise the message shown under the fields. */
export default function supabaseIssue(url, key) {
  const rawUrl = String(url || '').trim();
  const rawKey = String(key || '').trim();
  if (!rawUrl && !rawKey) return '';
  if (!rawUrl) return 'Add the Supabase project URL that goes with this key.';
  if (!rawKey) return 'Add the public anon key for this Supabase project.';
  if (!SUPABASE_URL_RE.test(rawUrl)) {
    return 'The Supabase URL must be your project address, for example https://your-project.supabase.co.';
  }
  if (/^sb_secret_/i.test(rawKey) || keyRole(rawKey) === 'service_role') {
    return 'That key is a service role or secret key. Only the public anon / publishable key can ship inside an app.';
  }
  const publishable = /^sb_publishable_[A-Za-z0-9_-]{10,}$/.test(rawKey);
  if (!publishable && keyRole(rawKey) !== 'anon') {
    return 'That is not a public anon key. Copy the anon / publishable key from your Supabase project settings.';
  }
  return '';
}