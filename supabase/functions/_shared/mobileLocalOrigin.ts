import { unpackCodebaseStep } from './zipBundle.ts';
import { scriptFile, zipOnlyStep } from './workflowScripts.ts';
import { SYNC_INJECT_SCRIPT, SYNC_RUNTIME } from './syncRuntime.ts';
import { RUNTIME_CONFIG_SCRIPT } from './siteOrigin.ts';
import { SUPABASE_ENV_SCRIPT } from './supabaseEnv.ts';

const CONFIGURE_SCRIPT = String.raw`
const fs = require('fs');
const file = 'wrapper/capacitor.config.json';
if (!fs.existsSync(file)) throw new Error('The Capacitor JSON configuration is missing.');
const config = JSON.parse(fs.readFileSync(file, 'utf8'));
config.webDir = 'www';
config.server = { hostname: 'localhost', androidScheme: 'https', iosScheme: 'capacitor', cleartext: false, allowNavigation: ['*'] };
fs.writeFileSync(file, JSON.stringify(config, null, 2));
console.log('MYAPPS_LOCAL_ORIGIN_CONFIGURED https://localhost capacitor://localhost webDir=www');
`;

const VERIFY_SCRIPT = String.raw`
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const assert = require('assert/strict');
const platform = process.argv[2];
const android = platform === 'android';
const nativeRoot = android ? 'wrapper/android/app/src/main/assets' : 'wrapper/ios/App/App';
const config = JSON.parse(fs.readFileSync(nativeRoot + '/capacitor.config.json', 'utf8'));
assert.equal(config.webDir, 'www');
assert.equal(config.server.hostname, 'localhost');
assert.equal(config.server.androidScheme, 'https');
assert.equal(config.server.iosScheme, 'capacitor');
assert.ok(!config.server.url, 'A remote URL overrides the embedded asset server.');
const bundle = path.resolve('wrapper/www');
const nativeBundle = path.resolve(nativeRoot, 'public');
let checked = 0;
function verify(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const source = path.join(dir, entry.name);
    if (entry.isDirectory()) { verify(source); continue; }
    const copied = path.join(nativeBundle, path.relative(bundle, source));
    const hash = (file) => crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
    assert.equal(hash(copied), hash(source), 'Native asset mismatch: ' + source);
    checked++;
  }
}
verify(bundle);
const shippedHtml = fs.readFileSync(path.join(nativeBundle, 'index.html'), 'utf8');
assert.match(shippedHtml, /<base href="\/">/);
// The shipped page must be the app itself, with the offline sync runtime in it.
assert.ok(!/^\s*-\s+name:\s/m.test(shippedHtml), 'The shipped index.html holds compiler instructions instead of the app.');
assert.ok(!/MYAPPS_SCRIPT/.test(shippedHtml), 'The shipped index.html holds compiler instructions instead of the app.');
assert.match(shippedHtml, /myapps-sync\.js/, 'The offline sync runtime is missing from the shipped app.');
// Verify the generated app, not private Capacitor source formatting. Constructor
// arguments and native source paths can change without changing server behavior.
console.log('MYAPPS_LOCAL_ORIGIN_VERIFIED ' + JSON.stringify({ platform, origin: android ? 'https://localhost/' : 'capacitor://localhost/', level: 'configuration', checked, nativeAssets: true, entry: true, syncRuntime: true }));
`;

export const MOBILE_ZIP_STEP = unpackCodebaseStep(
  'Bundle the uploaded codebase for offline use',
  'wrapper/www',
  [
    scriptFile('/tmp/myapps-runtime-config.cjs', RUNTIME_CONFIG_SCRIPT),
    'node /tmp/myapps-runtime-config.cjs wrapper/www',
    scriptFile('/tmp/myapps-supabase-env.cjs', SUPABASE_ENV_SCRIPT),
    'node /tmp/myapps-supabase-env.cjs wrapper/www',
    scriptFile('/tmp/myapps-sync-runtime.js', SYNC_RUNTIME),
    scriptFile('/tmp/myapps-inject-sync.cjs', SYNC_INJECT_SCRIPT),
    'node /tmp/myapps-inject-sync.cjs wrapper/www',
    scriptFile('/tmp/myapps-configure-mobile.cjs', CONFIGURE_SCRIPT),
    'node /tmp/myapps-configure-mobile.cjs',
    'PLATFORM=$(node -p \'JSON.parse(process.env.PAYLOAD).platform||"android"\')',
    '(cd wrapper && npx cap copy "$PLATFORM")',
  ].join('\n')
) + '\n\n' + zipOnlyStep('Verify the local bundle server', [
  scriptFile('/tmp/myapps-verify-mobile.cjs', VERIFY_SCRIPT),
  'PLATFORM=$(node -p \'JSON.parse(process.env.PAYLOAD).platform||"android"\')',
  'node /tmp/myapps-verify-mobile.cjs "$PLATFORM"',
].join('\n'));