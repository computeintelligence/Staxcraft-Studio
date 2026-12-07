/**
 * Runs inside the compiler after the archive is prepared. Writes the supplied
 * Supabase project URL and public anon key into the bundled app as Vite and
 * Create React App environment files, a runtime config file and a global the
 * app can read at run time. The key is never printed to the runner log.
 */
export const SUPABASE_ENV_SCRIPT = String.raw`
const fs = require('fs');
const path = require('path');
const root = path.resolve(process.argv[2]);
const payload = JSON.parse(process.env.PAYLOAD || '{}');
const config = payload.app_config || {};
const url = String(payload.supabase_url || config.supabase_url || '').trim().replace(/\/+$/, '');
const key = String(payload.supabase_anon_key || config.supabase_anon_key || '').trim();

if (!url || !key) {
  console.log('MYAPPS_SUPABASE_SKIPPED no database settings were supplied');
  process.exit(0);
}
if (!fs.existsSync(root)) {
  console.error('::error::The app files are missing, so the database settings could not be written.');
  process.exit(1);
}

const entries = [
  ['VITE_SUPABASE_URL', url],
  ['VITE_SUPABASE_ANON_KEY', key],
  ['REACT_APP_SUPABASE_URL', url],
  ['REACT_APP_SUPABASE_ANON_KEY', key],
  ['NEXT_PUBLIC_SUPABASE_URL', url],
  ['NEXT_PUBLIC_SUPABASE_ANON_KEY', key],
];

function writeEnv(file) {
  const existing = fs.existsSync(file) ? fs.readFileSync(file, 'utf8').split(/\r?\n/) : [];
  const kept = existing.filter((line) => {
    const name = line.split('=')[0].trim();
    return !entries.some((entry) => entry[0] === name);
  });
  while (kept.length && kept[kept.length - 1] === '') kept.pop();
  const body = kept.concat(entries.map((entry) => entry[0] + '=' + entry[1])).join('\n') + '\n';
  fs.writeFileSync(file, body);
}
writeEnv(path.join(root, '.env'));
writeEnv(path.join(root, '.env.production'));

const runtime = { supabaseUrl: url, supabaseAnonKey: key };
fs.writeFileSync(path.join(root, 'supabase.config.json'), JSON.stringify(runtime, null, 2));

const entry = path.join(root, 'index.html');
if (fs.existsSync(entry)) {
  let html = fs.readFileSync(entry, 'utf8');
  if (html.indexOf('__MYAPPS_SUPABASE__') === -1) {
    const bag = JSON.stringify(runtime);
    const tag = '<script>window.__MYAPPS_SUPABASE__=' + bag +
      ';window.SUPABASE_URL=' + JSON.stringify(url) +
      ';window.SUPABASE_ANON_KEY=' + JSON.stringify(key) + ';</script>';
    html = /<\/body>/i.test(html) ? html.replace(/<\/body>/i, () => tag + '</body>') : html + tag;
    fs.writeFileSync(entry, html);
  }
}

console.log('MYAPPS_SUPABASE_ENV ' + JSON.stringify({ url: url, keyLength: key.length, files: ['.env', '.env.production', 'supabase.config.json'] }));
`;