import { createClient } from 'npm:@supabase/supabase-js@2';
import { secrets } from './runtime.ts';

const API = 'https://api.github.com';
const OWNER_RE = /^[A-Za-z0-9](?:[A-Za-z0-9-]{0,38})$/;
const REPO_RE = /^[A-Za-z0-9._-]{1,100}$/;

export function readSecret(name) {
  try {
    const value = secrets.get(name);
    return value ? String(value).trim() : '';
  } catch (error) {
    return '';
  }
}

/** Accepts "owner", "@owner" or a full profile URL and returns the bare login. */
export function normalizeOwner(value) {
  return String(value || '')
    .trim()
    .replace(/^@/, '')
    .replace(/^https?:\/\/[^/]+\/?/i, '')
    .replace(/\/+$/, '')
    .split('/')[0];
}

/** Accepts "repo", "owner/repo" or a full repository URL and returns the repo name. */
export function normalizeRepo(value) {
  const raw = String(value || '')
    .trim()
    .replace(/\/+$/, '')
    .replace(/\.git$/i, '');
  if (!raw) return '';
  const parts = raw.split('/').filter(Boolean);
  return parts[parts.length - 1];
}

/**
 * GitHub answers a token that cannot perform an operation with a terse 403
 * "Resource not accessible by personal access token" (or a 404 when the token
 * cannot even see the repository). Turn that into the permission the compiler
 * repository actually needs, so the build log says what to fix.
 */
export function githubFailure(status: number, detail: string, owner: string, repo: string): string {
  const target = owner && repo ? `${owner}/${repo}` : 'the compiler repository';
  if (status === 401) {
    return `GitHub rejected GITHUB_TOKEN (401). Save a valid fine-grained token for ${target} in the Supabase function secrets, then try again.`;
  }
  if (status === 403) {
    return `GITHUB_TOKEN cannot start builds in ${target} (403). Use a fine-grained token for that repository with Contents: Read and write, plus Actions: Read and write so the workflow can be updated.`;
  }
  if (status === 404) {
    return `GitHub could not find ${target} (404). Check GITHUB_OWNER and GITHUB_REPO in the Supabase function secrets, and that the token can see that repository.`;
  }
  const tail = String(detail || '').trim().slice(0, 240);
  return `GitHub responded ${status}. ${tail}`.trim();
}

/**
 * Public origin of these Edge Functions. GitHub Actions posts the finished
 * binary back from outside the platform, so the callback must be the deployed
 * functions origin - never a preview/sandbox hostname, and never the old Base44
 * host (that backend writes to a different database, so the build record here
 * would never finish).
 */
const SUPABASE_ORIGIN = (Deno.env.get('SUPABASE_URL') || '').replace(/\/+$/, '');
export const FUNCTIONS_ORIGIN = SUPABASE_ORIGIN ? `${SUPABASE_ORIGIN}/functions/v1` : '';
export const BUILD_WEBHOOK_URL = FUNCTIONS_ORIGIN ? `${FUNCTIONS_ORIGIN}/mobileBuildComplete` : '';
export const DESKTOP_WEBHOOK_URL = FUNCTIONS_ORIGIN ? `${FUNCTIONS_ORIGIN}/desktopWebhook` : '';

/**
 * The compiler template repository this app ships with. Only a fallback: a
 * GITHUB_REPO environment value always wins.
 */
export const DEFAULT_COMPILER_REPO = 'app-compiler-template';

/**
 * The GitHub account connected inside the app (the same credential the source
 * picker uses). The build runner reuses it because these Edge Functions only
 * see their own project environment: the values saved on the platform's
 * Secrets page are not part of this runtime, which is what made every dispatch
 * report "not connected".
 */
async function connectedAccount() {
  const url = SUPABASE_ORIGIN;
  const key = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';
  if (!url || !key) return null;
  try {
    const client = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
    const { data, error } = await client
      .from('github_accounts')
      .select('login, name, token')
      .order('updated_date', { ascending: false })
      .limit(1)
      .maybeSingle();
    if (error) return null;
    return data || null;
  } catch (error) {
    return null;
  }
}

export async function getGithubConfig() {
  const account = await connectedAccount();
  const token = (readSecret('GITHUB_TOKEN') || String(account?.token || '')).trim();
  const owner = normalizeOwner(readSecret('GITHUB_OWNER') || account?.login || '');
  const repo = normalizeRepo(readSecret('GITHUB_REPO') || DEFAULT_COMPILER_REPO);
  const webhookSecret = readSecret('BUILD_WEBHOOK_SECRET');

  const missing = [];
  if (!token) missing.push('GITHUB_TOKEN');
  if (!OWNER_RE.test(owner)) missing.push('GITHUB_OWNER');
  if (!REPO_RE.test(repo)) missing.push('GITHUB_REPO');

  return {
    token,
    owner,
    repo,
    webhookSecret,
    configured: missing.length === 0,
    missing,
    account_login: String(account?.login || ''),
  };
}

export function githubHeaders(token: string, extra: Record<string, string> = {}) {
  return {
    Authorization: `Bearer ${token}`,
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
    'Content-Type': 'application/json',
    'User-Agent': 'MyApps-Converter',
    ...extra,
  };
}

