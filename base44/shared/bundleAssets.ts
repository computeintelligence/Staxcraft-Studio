/** Runs in the compiler, not in the app. Preserve root paths on the local origin. */
export const NORMALIZE_BUNDLE_SCRIPT = String.raw`
const fs = require('fs');
const path = require('path');
const root = path.resolve(process.argv[2]);
let rewritten = 0;
let scanned = 0;
function localFile(url) {
  const pathname = decodeURIComponent(url.split(/[?#]/)[0]);
  const full = path.resolve(root, '.' + pathname);
  return full.startsWith(root + path.sep) && fs.existsSync(full) && fs.statSync(full).isFile();
}
function normalize(url) {
  // Never rewrite external URLs, API calls, router paths, or computed JS strings.
  if (!/^\/(?!\/)/.test(url) || !/\.[a-z0-9]{1,8}(?:[?#]|$)/i.test(url)) return url;
  if (localFile(url)) return url;
  const segments = url.split('/');
  for (let i = 2; i < segments.length; i++) {
    const candidate = '/' + segments.slice(i).join('/');
    if (localFile(candidate)) { rewritten++; return candidate; }
  }
  return url;
}
function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.isSymbolicLink()) throw new Error('Bundle symlinks are not supported: ' + entry.name);
    const file = path.join(dir, entry.name);
    if (entry.isDirectory()) { walk(file); continue; }
    if (!/\.(html|css|[cm]?js)$/i.test(file)) continue;
    scanned++;
    let text = fs.readFileSync(file, 'utf8');
    // Quoted root paths in HTML and JS, and CSS url()/@import references.
    text = text.replace(/(["'\x60])(\/(?!\/)[^"'\x60\s<>]*?)\1/g,
      (match, quote, url) => quote + normalize(url) + quote);
    text = text.replace(/url\(\s*(\/(?!\/)[^\s)'"<>]+)\s*\)/g,
      (match, url) => 'url(' + normalize(url) + ')');
    text = text.replace(/(\bsrcset\s*=\s*["'])([^"']+)(["'])/gi,
      (match, start, values, end) => start + values.replace(/(^|,\s*)(\/[^\s,]+)/g,
        (item, gap, url) => gap + normalize(url)) + end);
    if (file === path.join(root, 'index.html')) {
      // A stable base is essential when an SPA refreshes a nested route.
      if (/<base\b/i.test(text)) text = text.replace(/<base\b[^>]*>/gi, '');
      if (!/<head\b[^>]*>/i.test(text)) throw new Error('index.html needs a head element.');
      // A replacement function keeps the matched tag intact; "$&" is only a
      // placeholder, so any text placed around it must never rely on expansion.
      text = text.replace(/<head\b[^>]*>/i, (tag) => tag + '<base href="/">');
    }
    fs.writeFileSync(file, text);
  }
}
walk(root);
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
let entryAssets = 0;
for (const tag of html.match(/<(?:script|link)\b[^>]*>/gi) || []) {
  if (/^<link/i.test(tag) && !/\brel\s*=\s*["'](?:stylesheet|modulepreload|preload)["']/i.test(tag)) continue;
  const match = tag.match(/\b(?:src|href)\s*=\s*["']([^"']+)["']/i);
  if (!match || /^(?:[a-z]+:|\/\/|#)/i.test(match[1])) continue;
  const url = new URL(match[1], 'https://localhost/');
  if (/\.(?:tsx?|jsx)$/i.test(url.pathname) || !localFile(url.pathname)) {
    throw new Error('Missing or uncompiled entry asset: ' + match[1] + '. Upload a browser-ready build.');
  }
  entryAssets++;
}
console.log('MYAPPS_ASSETS_NORMALIZED ' + JSON.stringify({ scanned, rewritten, entryAssets, base: '/' }));
`;