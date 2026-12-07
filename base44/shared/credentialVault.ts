/**
 * Credentials the compiler must keep for later builds are stored sealed, so a
 * stored record never carries a readable key. The vault key is derived from a
 * server-side secret and never leaves the backend.
 */
const PREFIX = 'enc:v1:';

async function vaultKey(): Promise<CryptoKey> {
  const material = Deno.env.get('BUILD_WEBHOOK_SECRET') || Deno.env.get('GITHUB_TOKEN') || '';
  if (!material) throw new Error('The credential vault is not configured. Add BUILD_WEBHOOK_SECRET on the Secrets page.');
  const digest = await crypto.subtle.digest(
    'SHA-256',
    new TextEncoder().encode(`myapps-supabase-vault:v1:${material}`)
  );
  return crypto.subtle.importKey('raw', digest, { name: 'AES-GCM' }, false, ['encrypt']);
}

function toBase64(bytes: Uint8Array): string {
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary);
}

/** Seals a value as `enc:v1:iv:ciphertext`, or returns '' for an empty value. */
export async function sealCredential(plain: unknown): Promise<string> {
  const value = String(plain || '').trim();
  if (!value) return '';
  const key = await vaultKey();
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const sealed = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, new TextEncoder().encode(value));
  return `${PREFIX}${toBase64(iv)}:${toBase64(new Uint8Array(sealed))}`;
}