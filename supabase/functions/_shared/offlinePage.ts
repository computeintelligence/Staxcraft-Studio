import { scriptFile } from './workflowScripts.ts';

/**
 * The page a wrapped website shows when the phone cannot reach it.
 *
 * A build that wraps a live address opens every page - `/portal`, `/admin`,
 * `/store/products` - from the network. When that request fails (no data, a
 * dropped connection, a reset by the carrier) Android used to draw its own
 * "Web page not available" page, which leaves the user stuck inside the app.
 * Capacitor loads `server.errorPath` from the bundled files on a main-frame
 * failure, so the app shows this page instead and can retry the address.
 */
const PAGE_SCRIPT = String.raw`
const fs = require('fs');
const path = require('path');

const file = 'wrapper/capacitor.config.json';
if (!fs.existsSync(file)) {
  console.log('::warning::The wrapper configuration is missing, so no offline page could be added.');
  process.exit(0);
}

const config = JSON.parse(fs.readFileSync(file, 'utf8'));
const server = config.server || {};
const site = String(server.url || '').trim();

// An offline bundle opens its own files, so it has no address to retry.
if (!site) {
  console.log('MYAPPS_OFFLINE_PAGE ' + JSON.stringify({ site: '', bundled: true }));
  process.exit(0);
}

let host = site;
try {
  host = new URL(site).host;
} catch (error) {}

const payload = JSON.parse(process.env.PAYLOAD || '{}');
const appConfig = payload.app_config || {};
const name = String(config.appName || appConfig.app_name || 'This app');
const theme = /^#[0-9a-f]{6}$/i.test(String(appConfig.theme_color || '')) ? String(appConfig.theme_color) : '#4F46E5';
// A near-black theme colour would hide the button on this dark page.
function luminance(hex) {
  const channels = [1, 3, 5].map(function (index) {
    const value = parseInt(hex.slice(index, index + 2), 16) / 255;
    return value <= 0.03928 ? value / 12.92 : Math.pow((value + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
}
const colour = luminance(theme) < 0.16 ? '#4F46E5' : theme;
// A light theme needs dark text on its button; a dark one needs white text.
const ink = luminance(colour) > 0.5 ? '#111827' : '#ffffff';

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, function (character) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[character];
  });
}

const safeName = escapeHtml(name);
const safeHost = escapeHtml(host);
const safeColour = escapeHtml(colour);
const safeInk = escapeHtml(ink);

const page = [
  '<!doctype html>',
  '<html lang="en">',
  '<head>',
  '<meta charset="utf-8" />',
  '<meta name="viewport" content="width=device-width, initial-scale=1" />',
  '<title>' + safeName + '</title>',
  '<style>',
  '  html, body { margin: 0; height: 100%; }',
  '  body {',
  '    display: flex; align-items: center; justify-content: center;',
  '    padding: 24px; box-sizing: border-box;',
  '    background: #0b0d12; color: #f5f7fa;',
  '    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;',
  '    -webkit-text-size-adjust: 100%;',
  '  }',
  '  .card { width: 100%; max-width: 380px; text-align: center; }',
  '  .dot { width: 56px; height: 56px; margin: 0 auto 20px; border-radius: 18px; background: ' + safeColour + '; opacity: 0.9; }',
  '  h1 { margin: 0 0 10px; font-size: 19px; font-weight: 700; line-height: 1.35; }',
  '  p { margin: 0 0 22px; font-size: 13.5px; line-height: 1.6; color: #a9b1c0; }',
  '  button {',
  '    width: 100%; min-height: 48px; border: 0; border-radius: 14px;',
  '    background: ' + safeColour + '; color: ' + safeInk + ';',
  '    font-size: 14px; font-weight: 700; cursor: pointer;',
  '    -webkit-tap-highlight-color: transparent;',
  '  }',
  '  button[disabled] { opacity: 0.6; }',
  '  .status { margin: 14px 0 0; font-size: 12px; color: #7d8697; min-height: 16px; }',
  '</style>',
  '</head>',
  '<body>',
  '<div class="card">',
  '  <div class="dot"></div>',
  '  <h1>' + safeName + ' cannot load right now</h1>',
  '  <p>Check your connection and try again. This app opens ' + safeHost + ' over the internet.</p>',
  '  <button id="retry" type="button">Try again</button>',
  '  <p class="status" id="status"></p>',
  '</div>',
  '<script>',
  '  var site = ' + JSON.stringify(site) + ';',
  '  var button = document.getElementById("retry");',
  '  var status = document.getElementById("status");',
  '  var busy = false;',
  '  function retry() {',
  '    if (busy) return;',
  '    busy = true;',
  '    button.disabled = true;',
  '    status.textContent = "Trying again...";',
  '    window.location.replace(site);',
  '  }',
  '  button.addEventListener("click", retry);',
  '  window.addEventListener("online", retry);',
  '</script>',
  '</body>',
  '</html>',
  ''
].join('\n');

fs.mkdirSync('wrapper/www', { recursive: true });
fs.writeFileSync(path.join('wrapper', 'www', 'error.html'), page);
config.server = Object.assign({}, server, { errorPath: 'error.html' });
fs.writeFileSync(file, JSON.stringify(config, null, 2));
console.log('MYAPPS_OFFLINE_PAGE ' + JSON.stringify({ site: site, host: host, errorPath: 'error.html' }));
`;

export const OFFLINE_PAGE_STEP_NAME = 'Add the offline retry page';

/** Writes the retry page into the wrapper and points Capacitor's error path at it. */
export const OFFLINE_PAGE_STEP = [
  `      - name: ${OFFLINE_PAGE_STEP_NAME}`,
  '        shell: bash',
  '        env:',
  '          PAYLOAD: ${{ toJson(github.event.client_payload) }}',
  '        run: |',
  ...[
    'set -euo pipefail',
    "PLATFORM=$(node -p 'JSON.parse(process.env.PAYLOAD||\"{}\").platform||\"android\"')",
    'if [ "$PLATFORM" = "ios" ]; then TARGET=ios; else TARGET=android; fi',
    scriptFile('/tmp/myapps-offline-page.cjs', PAGE_SCRIPT),
    'node /tmp/myapps-offline-page.cjs',
    '(cd wrapper && npx cap copy "$TARGET")',
    'echo "The app shows a retry page instead of a dead error when the site cannot be reached."',
  ]
    .join('\n')
    .split('\n')
    .map((line) => `          ${line}`),
].join('\n');

export function offlinePageStepPresent(text: string) {
  return String(text).includes(OFFLINE_PAGE_STEP_NAME);
}
