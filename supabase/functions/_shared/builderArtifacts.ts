/**
 * Pure helpers shared by the builder build trigger and its completion webhooks.
 * No imports: the same rules are unit-checked by bundling this file alone.
 */

export const ARTIFACT_KEYS = ['android', 'aab', 'ios', 'windows', 'macos', 'linux'];

const KEY_ALIASES: Record<string, string> = {
  apk: 'android',
  android: 'android',
  'android-apk': 'android',
  aab: 'aab',
  bundle: 'aab',
  'android-aab': 'aab',
  ipa: 'ios',
  ios: 'ios',
  exe: 'windows',
  win: 'windows',
  windows: 'windows',
  nsis: 'windows',
  dmg: 'macos',
  mac: 'macos',
  macos: 'macos',
  'mac-os': 'macos',
  appimage: 'linux',
  linux: 'linux',
  deb: 'linux',
  rpm: 'linux',
};

export function normalizeArtifactKey(value: unknown): string {
  const key = String(value || '')
    .trim()
    .toLowerCase()
    .replace(/[_\s.]+/g, '-');
  return KEY_ALIASES[key] || '';
}

/** "success" / "completed" / "failed" / "building" from the runner's wording. */
export function normalizeBuildStatus(value: unknown): 'building' | 'completed' | 'failed' | '' {
  const status = String(value || '').trim().toLowerCase();
  if (['success', 'succeeded', 'completed', 'complete', 'ready'].includes(status)) return 'completed';
  if (['failed', 'failure', 'error', 'cancelled', 'canceled'].includes(status)) return 'failed';
  if (['building', 'queued', 'started', 'running', 'in_progress'].includes(status)) return 'building';
  return '';
}

function httpsUrl(value: unknown): string {
  const url = String(value || '').trim();
  return /^https:\/\/\S+$/i.test(url) ? url.slice(0, 2000) : '';
}

/**
 * Keeps every artifact a project already has and adds the ones this callback
 * reports, so a single-platform retry never erases the other downloads.
 */
export function mergeArtifactUrls(existing: unknown, incoming: unknown): Record<string, string> {
  const merged: Record<string, string> = {};
  const sources = [existing, incoming];
  for (const source of sources) {
    if (!source || typeof source !== 'object') continue;
    for (const [rawKey, rawUrl] of Object.entries(source as Record<string, unknown>)) {
      const key = normalizeArtifactKey(rawKey);
      const url = httpsUrl(rawUrl);
      if (key && url) merged[key] = url;
    }
  }
  return merged;
}
