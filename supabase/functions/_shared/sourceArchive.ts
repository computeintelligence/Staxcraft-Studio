/**
 * Uploaded codebase archives are stored in a private bucket and handed to the
 * app as a signed link. That signature expires, so a project uploaded days ago
 * would send the runner a dead link (the download answered 400 and the compile
 * stopped before it started). Every dispatch therefore re-signs the archive
 * from its storage path, which keeps the bucket private and the link usable.
 */

const SUPABASE_ORIGIN = (Deno.env.get('SUPABASE_URL') || '').replace(/\/+$/, '');
const SERVICE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';

/** Six hours is far more than a runner needs to fetch the archive. */
const SIGNED_URL_TTL_SECONDS = 6 * 60 * 60;

const STORAGE_URL_RE = /^https?:\/\/[^/]+\/storage\/v1\/object\/(sign|public)\/([^/?#]+)\/([^?#]+)/i;

/** True when the value is a storage link this helper can refresh. */
export function isStorageArchiveUrl(value: string): boolean {
  return STORAGE_URL_RE.test(String(value || ''));
}

/**
 * Returns a download link the GitHub runner can use right now. Anything that
 * is not a Supabase storage link (for example a repository archive) is
 * returned unchanged, so callers can use this unconditionally.
 */
export async function refreshSourceArchiveUrl(value: string): Promise<string> {
  const url = String(value || '').trim();
  const match = url.match(STORAGE_URL_RE);
  if (!match || !SUPABASE_ORIGIN || !SERVICE_KEY) return url;
  const [, kind, bucket, path] = match;
  // A public object never expires, so its link is already permanent.
  if (kind.toLowerCase() === 'public') return url;
  try {
    const response = await fetch(`${SUPABASE_ORIGIN}/storage/v1/object/sign/${bucket}/${path}`, {
      method: 'POST',
      signal: AbortSignal.timeout(8000),
      headers: {
        Authorization: `Bearer ${SERVICE_KEY}`,
        apikey: SERVICE_KEY,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ expiresIn: SIGNED_URL_TTL_SECONDS }),
    });
    if (!response.ok) return url;
    const data = await response.json().catch(() => ({}));
    const signed = String(data?.signedURL || data?.signedUrl || '');
    if (!signed) return url;
    if (/^https?:\/\//i.test(signed)) return signed;
    return `${SUPABASE_ORIGIN}/storage/v1${signed.startsWith('/') ? '' : '/'}${signed}`;
  } catch {
    return url;
  }
}
