/**
 * The optional Original Site URL of a codebase build. The compiled app still
 * runs from the files bundled inside it; this value only tells the app's own
 * code which origin its API calls and sign-in should point at.
 */
export const SITE_URL_RE = /^https:\/\/[a-z0-9.-]+\.[a-z]{2,}(?::\d{2,5})?(\/\S*)?$/i;

/** A canonical https origin (with an optional path), or an empty string when unset or malformed. */
export function normalizeSiteUrl(value: unknown): string {
  const raw = String(value || '').trim();
  if (!raw || raw.length > 500 || !SITE_URL_RE.test(raw)) return '';
  try {
    const url = new URL(raw);
    if (url.protocol !== 'https:' || !url.hostname || url.username || url.password) return '';
    return (url.origin + url.pathname).replace(/\/+$/, '');
  } catch {
    return '';
  }
}

/**
 * Runs in the compiler. Writes the runtime configuration into the bundled app
 * so its code can read the canonical origin instead of resolving requests
 * against the local web origin, and records the values in the runner log.
 */
export const RUNTIME_CONFIG_SCRIPT = String.raw`
const fs = require('fs');
const path = require('path');
const root = path.resolve(process.argv[2]);
const payload = JSON.parse(process.env.PAYLOAD || '{}');
const config = payload.app_config || {};
const raw = String(config.site_url || payload.website_url || '').trim();
const siteUrl = /^https:\/\/[a-z0-9.-]+\.[a-z]{2,}(?::\d{2,5})?(\/\S*)?$/i.test(raw) ? raw.replace(/\/+$/, '') : '';

if (!fs.existsSync(root)) {
  console.error('::error::The app files are missing, so the runtime configuration could not be written.');
  process.exit(1);
}

const runtime = {
  appName: String(config.app_name || payload.app_name || ''),
  platform: String(config.platform || payload.platform || ''),
  siteUrl: siteUrl,
  apiBase: siteUrl,
  offlineBundle: true,
};
fs.writeFileSync(path.join(root, 'myapps-runtime-config.json'), JSON.stringify(runtime, null, 2));

const entry = path.join(root, 'index.html');
if (!fs.existsSync(entry)) {
  console.error('::error::The app files have no index.html to carry the runtime configuration.');
  process.exit(1);
}

let html = fs.readFileSync(entry, 'utf8');
if (html.indexOf('__MYAPPS_CONFIG__') === -1) {
  const bag = JSON.stringify(runtime).replace(/</g, '\u003c');
  const tag = '<script>window.__MYAPPS_CONFIG__=' + bag +
    ';window.__MYAPPS_SITE_URL__=' + JSON.stringify(siteUrl) +
    ';window.MyApps=window.MyApps||{};window.MyApps.config=window.__MYAPPS_CONFIG__;</script>';
  html = /<\/body>/i.test(html) ? html.replace(/<\/body>/i, () => tag + '</body>') : html + tag;
  fs.writeFileSync(entry, html);
}

console.log('MYAPPS_RUNTIME_CONFIG ' + JSON.stringify({ siteUrl: siteUrl, apiBase: siteUrl, configFile: 'myapps-runtime-config.json' }));
`;