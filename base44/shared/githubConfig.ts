import { secrets } from 'base44:runtime';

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
 * Public origin of the Supabase Edge Functions. GitHub Actions calls the
 * webhook from outside the platform, so it must never be a preview hostname.
 */
const SUPABASE_ORIGIN = (Deno.env.get('SUPABASE_URL') || '').replace(/\/+$/, '');
export const APP_ORIGIN = SUPABASE_ORIGIN ? `${SUPABASE_ORIGIN}/functions/v1` : '';

export const BUILD_WEBHOOK_URL = APP_ORIGIN ? `${APP_ORIGIN}/mobileBuildComplete` : '';

export const DESKTOP_WEBHOOK_URL = APP_ORIGIN ? `${APP_ORIGIN}/desktopWebhook` : '';

export function getGithubConfig() {
  const token = readSecret('GITHUB_TOKEN');
  const owner = normalizeOwner(readSecret('GITHUB_OWNER'));
  const repo = normalizeRepo(readSecret('GITHUB_REPO'));
  return {
    token,
    owner,
    repo,
    webhookSecret: readSecret('BUILD_WEBHOOK_SECRET'),
    configured: Boolean(token && owner && repo),
  };
}