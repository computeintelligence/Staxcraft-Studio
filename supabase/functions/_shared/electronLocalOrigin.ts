/** Standard, secure origin; no TCP port, file:// navigation, or disabled web security. */
export const ELECTRON_LOCAL_ORIGIN_SCRIPT = String.raw`
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');
const { net } = require('electron');
const SCHEME = 'myapps';
const ORIGIN = SCHEME + '://localhost/';
const privileges = { standard: true, secure: true, supportFetchAPI: true, corsEnabled: true, stream: true };
function installLocalOrigin(localSession, directory) {
  const root = fs.realpathSync(directory);
  const inside = (file) => file === root || file.startsWith(root + path.sep);
  localSession.protocol.handle(SCHEME, async (request) => {
    const url = new URL(request.url);
    if (url.host !== 'localhost') return new Response('Forbidden', { status: 403 });
    if (!['GET', 'HEAD'].includes(request.method)) return new Response('Method not allowed', { status: 405 });
    let pathname;
    try { pathname = decodeURIComponent(url.pathname); } catch { return new Response('Bad path', { status: 400 }); }
    if (pathname.includes('\\') || pathname.includes('\0')) return new Response('Bad path', { status: 400 });
    let file = path.resolve(root, '.' + pathname);
    if (!inside(file)) return new Response('Forbidden', { status: 403 });
    if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, 'index.html');
    if (!fs.existsSync(file)) {
      // Only documents get SPA fallback; missing JS/CSS must remain a real 404.
      const documentRequest = request.mode === 'navigate' || (request.headers.get('accept') || '').includes('text/html');
      if (!documentRequest || path.extname(pathname)) return new Response('Not found', { status: 404 });
      file = path.join(root, 'index.html');
    }
    if (!inside(fs.realpathSync(file)) || !fs.statSync(file).isFile()) return new Response('Forbidden', { status: 403 });
    const response = await net.fetch(pathToFileURL(file).href);
    const headers = new Headers(response.headers);
    headers.set('X-Content-Type-Options', 'nosniff');
    headers.set('Cache-Control', 'no-cache');
    return new Response(request.method === 'HEAD' ? null : response.body, { status: response.status, headers });
  });
}
module.exports = { SCHEME, ORIGIN, privileges, installLocalOrigin };
`;

export const ELECTRON_VERIFY_SCRIPT = String.raw`
module.exports = async function verifyBundle(win, localSession, origin) {
  const assert = require('assert/strict');
  const html = await localSession.fetch(origin);
  assert.equal(html.status, 200);
  assert.match(html.headers.get('content-type') || '', /text\/html/);
  const index = await html.text();
  const deep = await localSession.fetch(origin + '__myapps_probe__/route', { headers: { Accept: 'text/html' } });
  assert.equal(deep.status, 200);
  assert.equal(await deep.text(), index, 'SPA document fallback differs from index.html');
  assert.equal((await localSession.fetch(origin + '__myapps_missing__.js')).status, 404);
  let checked = 0;
  for (const tag of index.match(/<(?:script|link)\b[^>]*>/gi) || []) {
    if (/^<link/i.test(tag) && !/\brel\s*=\s*["'](?:stylesheet|modulepreload)["']/i.test(tag)) continue;
    const match = tag.match(/\b(?:src|href)\s*=\s*["']([^"']+)["']/i);
    if (!match) continue;
    const url = new URL(match[1], origin);
    if (url.protocol !== 'myapps:') continue;
    const response = await localSession.fetch(url.href);
    assert.equal(response.status, 200, 'Entry asset missing: ' + url.href);
    assert.doesNotMatch(response.headers.get('content-type') || '', /text\/html/);
    checked++;
  }
  await win.loadURL(origin);
  const waitForContent = async () => {
    for (let attempt = 0; attempt < 60; attempt++) {
      const rendered = await win.webContents.executeJavaScript(
        '(() => { const b=document.body.cloneNode(true); b.querySelectorAll("script,style,noscript").forEach(n=>n.remove()); return !!(b.textContent.trim() || b.querySelector("img,svg,canvas,video,iframe,input,button")); })()'
      );
      if (rendered) return;
      await new Promise((resolve) => setTimeout(resolve, 250));
    }
    throw new Error('The bundled app rendered an empty document after 15 seconds.');
  };
  await waitForContent();
  await win.webContents.executeJavaScript('history.pushState({}, "", "/__myapps_probe__/route")');
  await Promise.race([
    new Promise((resolve, reject) => {
      win.webContents.once('did-finish-load', resolve);
      win.webContents.once('did-fail-load', (_event, code, message) => reject(new Error(code + ': ' + message)));
      win.webContents.reload();
    }),
    new Promise((_, reject) => setTimeout(() => reject(new Error('SPA reload timed out.')), 20000)),
  ]);
  await waitForContent();
  assert.equal(new URL(win.webContents.getURL()).pathname, '/__myapps_probe__/route');
  console.log('MYAPPS_LOCAL_ORIGIN_VERIFIED ' + JSON.stringify({ origin, platform: process.platform, level: 'renderer', checked, spaFallback: true, historyReload: true }));
};
`;