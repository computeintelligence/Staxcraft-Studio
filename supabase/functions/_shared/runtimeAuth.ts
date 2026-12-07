// Password hashing and scoped end-user JWTs for the multi-tenant runtime gateway.
// WebCrypto only, so it runs in Edge Functions without extra packages.

const enc = new TextEncoder();
const ITERATIONS = 100_000;

const b64 = (bytes: Uint8Array) => btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unb64 = (text: string) => {
  const padded = text.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - (text.length % 4)) % 4);
  return Uint8Array.from(atob(padded), (c) => c.charCodeAt(0));
};
const b64json = (value: unknown) => b64(enc.encode(JSON.stringify(value)));

function equal(a: Uint8Array, b: Uint8Array) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
  return diff === 0;
}

async function pbkdf2(password: string, salt: Uint8Array, iterations: number) {
  const key = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveBits']);
  return new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations }, key, 256));
}

export async function hashPassword(password: string): Promise<string> {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  return `pbkdf2$${ITERATIONS}$${b64(salt)}$${b64(await pbkdf2(password, salt, ITERATIONS))}`;
}

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const [scheme, iterations, salt, hash] = String(stored || '').split('$');
  if (scheme !== 'pbkdf2' || !iterations || !salt || !hash) return false;
  return equal(await pbkdf2(password, unb64(salt), Number(iterations)), unb64(hash));
}

export interface RuntimeClaims {
  sub: string;
  appId: string;
  role: string;
  exp: number;
}

function secret(): string {
  // A dedicated secret is preferred; the service-role key is a server-only fallback.
  const value = Deno.env.get('RUNTIME_JWT_SECRET') || Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';
  if (!value) throw new Error('RUNTIME_JWT_SECRET is not configured.');
  return value;
}

async function hmac(data: string) {
  const key = await crypto.subtle.importKey('raw', enc.encode(secret()), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return new Uint8Array(await crypto.subtle.sign('HMAC', key, enc.encode(data)));
}

export async function signToken(claims: Omit<RuntimeClaims, 'exp'>, ttlSeconds = 60 * 60 * 24 * 7): Promise<string> {
  const head = b64json({ alg: 'HS256', typ: 'JWT' });
  const body = b64json({ ...claims, iss: 'yourbuilder-runtime', exp: Math.floor(Date.now() / 1000) + ttlSeconds });
  return `${head}.${body}.${b64(await hmac(`${head}.${body}`))}`;
}

export async function verifyToken(token: string): Promise<RuntimeClaims | null> {
  const [head, body, sig] = String(token || '').split('.');
  if (!head || !body || !sig) return null;
  try {
    if (!equal(await hmac(`${head}.${body}`), unb64(sig))) return null;
    const claims = JSON.parse(new TextDecoder().decode(unb64(body)));
    if (claims.iss !== 'yourbuilder-runtime' || !claims.sub || !claims.appId) return null;
    if (typeof claims.exp !== 'number' || claims.exp < Date.now() / 1000) return null;
    return claims as RuntimeClaims;
  } catch {
    return null;
  }
}
