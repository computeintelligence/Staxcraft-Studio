import { MOBILE_ZIP_STEP } from './mobileLocalOrigin.ts';
import { ANDROID_TV_STEP } from './androidTvWrapper.ts';
import { MOBILE_BROWSER_STEP } from './mobileBrowser.ts';
import { PERMISSIONS_STEP } from './permissions.ts';
import { BOTTOM_NAV_STEP } from './bottomNav.ts';
import { OFFLINE_PAGE_STEP } from './offlinePage.ts';
import { IOS_SIGNING_JOB, iosSigningPresent } from './iosSigning.ts';
export { MOBILE_ZIP_STEP } from './mobileLocalOrigin.ts';
export { ANDROID_TV_STEP } from './androidTvWrapper.ts';
export { MOBILE_BROWSER_STEP, MOBILE_BROWSER_STEP_NAME } from './mobileBrowser.ts';
export { BOTTOM_NAV_STEP, BOTTOM_NAV_STEP_NAME } from './bottomNav.ts';

export const WORKFLOW_PATH = '.github/workflows/build.yml';

import { githubHeaders } from './githubConfig.ts';
import { scriptFile } from './workflowScripts.ts';

export { githubHeaders };

async function githubGet(config, path: string) {
  const res = await fetch(`https://api.github.com/repos/${config.owner}/${config.repo}${path}`, {
    signal: AbortSignal.timeout(10000),
    headers: githubHeaders(config.token),
  });
  return res;
}

export function decodeBase64File(content: string) {
  try {
    return atob(String(content).replace(/\s+/g, ''));
  } catch {
    return '';
  }
}

export function encodeBase64File(text: string) {
  const bytes = new TextEncoder().encode(text);
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary);
}

/** Lists the workflow files in the template repository. */
export async function listWorkflows(config) {
  const res = await githubGet(config, '/actions/workflows');
  if (!res.ok) return { ok: false, status: res.status, items: [] };
  const data = await res.json().catch(() => ({}));
  const items = Array.isArray(data.workflows) ? data.workflows : [];
  return { ok: true, status: res.status, items: items.map((w) => ({ path: w.path, name: w.name, state: w.state })) };
}

/** Reads one workflow file and reports how it configures the native background. */
export async function readWorkflow(config, path: string = WORKFLOW_PATH) {
  const res = await githubGet(config, `/contents/${path}`);
  if (res.status === 404) return { ok: true, present: false, text: '', sha: '', status: 404 };
  if (!res.ok) return { ok: false, present: false, text: '', sha: '', status: res.status };
  const data = await res.json().catch(() => ({}));
  const text = decodeBase64File(data.content || '');
  return { ok: true, present: true, text, sha: data.sha || '', status: res.status };
}

export async function writeWorkflow(config, path: string, text: string, sha: string) {
  const res = await fetch(`https://api.github.com/repos/${config.owner}/${config.repo}/contents/${path}`, {
    method: 'PUT',
    signal: AbortSignal.timeout(15000),
    headers: githubHeaders(config.token),
    body: JSON.stringify({
      message: 'Update the MyApps build workflow',
      content: encodeBase64File(text),
      ...(sha ? { sha } : {}),
    }),
  });
  if (res.ok) return { ok: true, error: '' };
  const data = await res.json().catch(() => ({}));
  const message = data.message || `GitHub responded ${res.status}`;
  // GitHub answers "Not Found" when the token may read the repository but not
  // write workflow files, which otherwise looks like a missing file.
  const permission =
    res.status === 401 || res.status === 403 || res.status === 404
      ? ` The GITHUB_TOKEN needs Contents and Workflows read/write access to ${config.owner}/${config.repo}.`
      : '';
  return { ok: false, error: `${message}.${permission}` };
}

/**
 * The wrapper paints its window and web view with the theme colour while the
 * remote site loads, which shows as a solid flash after the splash screen.
 * Rewrite only those colour values so every native surface stays neutral.
 */
function closeBraces(line: string) {
  const open = (line.match(/\{/g) || []).length;
  const close = (line.match(/\}/g) || []).length;
  if (open <= close) return line;
  const [, head, comma] = line.match(/^(.*?)(,?)\s*$/) || [];
  return `${head}${'}'.repeat(open - close)}${comma || ''}`;
}

export function neutralizeBackgrounds(text: string) {
  let changes = 0;
  const out = String(text)
    .split('\n')
    .map((line) => {
      if (!/backgroundColor\s*:/.test(line)) return line;
      let next = line;
      if (!/"#FFFFFF"/i.test(next)) {
        next = next.replace(/backgroundColor\s*:\s*([^,}]+)/, 'backgroundColor: "#FFFFFF"');
      }
      next = closeBraces(next);
      if (next !== line) changes += 1;
      return next;
    })
    .join('\n');
  return { text: out, changes };
}

/**
 * Each build stamps its own version onto the Android project, so installing an
 * update over the previous app is accepted by the device.
 */
export const VERSION_STEP = [
  '      - name: Stamp the app version',
  '        env:',
  '          PAYLOAD: ${{ toJson(github.event.client_payload) }}',
  '        run: |',
  "          VERSION_NAME=$(node -p 'const c=(JSON.parse(process.env.PAYLOAD||\"{}\").app_config||{}); c.version_name||\"1.0.0\"')",
  "          VERSION_CODE=$(node -p 'const c=(JSON.parse(process.env.PAYLOAD||\"{}\").app_config||{}); c.version_code||1')",
  '          sed -i -E "s/versionName \\"[^\\"]*\\"/versionName \\"$VERSION_NAME\\"/; s/versionCode [0-9]+/versionCode $VERSION_CODE/" wrapper/android/app/build.gradle',
  '          echo "Stamped version $VERSION_NAME (build $VERSION_CODE)"',
  '          grep -E "versionName|versionCode" wrapper/android/app/build.gradle',
].join('\n');

const VERSION_STEP_ANCHORS = [
  '      - name: Apply the app icon and splash screen',
  '      - name: Compile the APK',
];

/**
 * Android refuses an update signed with a different key. The runner usually
 * creates a fresh debug key every run, so one key is kept in the repository and
 * reused, which lets each update install over the previous app.
 */
export const SIGNING_STEP = [
  '      - name: Keep the same signing key for updates',
  '        working-directory: wrapper',
  '        env:',
  // A branch name may hold shell metacharacters, so it reaches the script as
  // data in an environment variable rather than interpolated into the command.
  '          DEFAULT_BRANCH: ${{ github.event.repository.default_branch }}',
  '        run: |',
  '          mkdir -p "$HOME/.android" keystore',
  '          if [ ! -f keystore/debug.keystore ]; then',
  '            keytool -genkeypair -keystore keystore/debug.keystore -storepass android -keypass android \\',
  '              -alias androiddebugkey -keyalg RSA -keysize 2048 -validity 10000 \\',
  '              -dname "CN=Android Debug,O=Android,C=US"',
  '            git add -f keystore/debug.keystore',
  '            git -c user.name=myapps-bot -c user.email=builds@myapps.local commit -m "Store the app signing key so updates install over each other" >/dev/null || true',
  '            git push origin "HEAD:$DEFAULT_BRANCH" || echo "::warning::Could not store the signing key in the repository."',
  '          fi',
  '          cp keystore/debug.keystore "$HOME/.android/debug.keystore"',
  '          echo "Signing key ready - updates install over the previous build."',
].join('\n');

/**
 * Android signs a debug build with whatever key the runner happens to have, so
 * each run produced a different certificate and the phone refused the new APK
 * over the previous copy ("App not installed"). Re-signing the finished APK with
 * the key stored in the repository keeps every build on one certificate.
 */
export const SIGN_APK_STEP = [
  '      - name: Sign the APK with the app signing key',
  '        run: |',
  '          set -euo pipefail',
  '          SDK="${ANDROID_HOME:-${ANDROID_SDK_ROOT:-$HOME/Android/Sdk}}"',
  '          APKSIGNER=$(ls -1 "$SDK"/build-tools/*/apksigner 2>/dev/null | sort -V | tail -1 || true)',
  '          if [ -z "$APKSIGNER" ] || [ ! -x "$APKSIGNER" ]; then',
  '            echo "::error::apksigner was not found in the Android SDK."',
  '            exit 1',
  '          fi',
  '          "$(dirname "$APKSIGNER")/zipalign" -f -p 4 wrapper/android/app/build/outputs/apk/debug/app-debug.apk /tmp/app-aligned.apk',
  '          "$APKSIGNER" sign --ks wrapper/keystore/debug.keystore --ks-pass pass:android \\',
  '            --ks-key-alias androiddebugkey --key-pass pass:android \\',
  '            --out app.apk /tmp/app-aligned.apk',
  '          "$APKSIGNER" verify --print-certs app.apk | head -6',
].join('\n');

/** The publish step copies the debug APK; the signed one is already at the root. */
const PUBLISH_DEBUG_COPY = /^ {10}cp wrapper\/android\/app\/build\/outputs\/apk\/debug\/app-debug\.apk app\.apk\r?\n/m;
const COMPILE_STEP = /^ {6}- name: Compile the APK\r?\n(?: {8}.*\r?\n)*/m;

export function signStepPresent(text: string) {
  return String(text).includes('Sign the APK with the app signing key');
}

/** Puts the re-signing step after the compile step so the release ships that APK. */
export function ensureSignedApk(text: string) {
  let source = String(text);
  let changes = 0;
  if (!signStepPresent(source)) {
    const compile = source.match(COMPILE_STEP);
    if (compile) {
      const block = compile[0].replace(/\s+$/, '');
      source = source.replace(compile[0], () => `${block}\n${SIGN_APK_STEP}\n`);
      changes += 1;
    }
  }
  if (signStepPresent(source) && PUBLISH_DEBUG_COPY.test(source)) {
    source = source.replace(PUBLISH_DEBUG_COPY, '');
    changes += 1;
  }
  return { text: source, changes };
}

/**
 * A phone refuses a package that is truncated, unsigned or not an APK at all,
 * and the device only says "App not installed". The build checks the file it is
 * about to publish and reports the reason instead.
 */
export const INSTALLER_CHECK_STEP_NAME = 'Verify the installer before publishing';

/** Reads the finished APK the way a device would before it is published. */
const APK_CHECK_SCRIPT = String.raw`
const fs = require('fs');

const ERROR_FILE = '/tmp/myapps-apk-error';

function fail(message) {
  fs.writeFileSync(ERROR_FILE, message);
  process.exit(1);
}

if (!fs.existsSync('app.apk')) {
  fail('The compiler produced no app.apk, so there is nothing to install.');
}

const buffer = fs.readFileSync('app.apk');
if (buffer.subarray(0, 2).toString() !== 'PK') {
  fail('app.apk is not an APK archive, so a phone cannot install it.');
}
if (!buffer.includes(Buffer.from('AndroidManifest.xml'))) {
  fail('app.apk has no AndroidManifest.xml, so Android cannot install it.');
}
if (!buffer.includes(Buffer.from('classes.dex'))) {
  fail('app.apk has no app code, so it would not start after installing.');
}
if (!buffer.includes(Buffer.from('APK Sig Block 42')) && !buffer.includes(Buffer.from('META-INF/ANDROIDD'))) {
  fail('app.apk carries no signature, so Android will refuse to install it.');
}
console.log('app.apk is a complete, signed APK archive');
`;

export const INSTALLER_CHECK_STEP = [
  `      - name: ${INSTALLER_CHECK_STEP_NAME}`,
  '        shell: bash',
  '        run: |',
  ...[
    'set -euo pipefail',
    'fail() {',
    '  echo "INSTALL_ERROR=$1" >> "$GITHUB_ENV"',
    '  echo "::error::$1"',
    '  exit 1',
    '}',
    scriptFile('/tmp/myapps-check-apk.cjs', APK_CHECK_SCRIPT),
    'if [ ! -s app.apk ]; then',
    '  fail "The compiler produced no app.apk, so there is nothing to install."',
    'fi',
    'node /tmp/myapps-check-apk.cjs || fail "$(cat /tmp/myapps-apk-error)"',
    'SDK="${ANDROID_HOME:-${ANDROID_SDK_ROOT:-$HOME/Android/Sdk}}"',
    'APKSIGNER=$(ls -1 "$SDK"/build-tools/*/apksigner 2>/dev/null | sort -V | tail -1 || true)',
    'if [ -z "$APKSIGNER" ] || [ ! -x "$APKSIGNER" ]; then',
    '  echo "::warning::apksigner was not found, so the signature could not be checked."',
    'elif ! "$APKSIGNER" verify app.apk; then',
    '  fail "app.apk is not correctly signed, so Android will refuse to install it."',
    'fi',
    'echo "The installer is a valid, signed APK ready to download."',
  ].join('\n').split('\n').map((line) => `          ${line}`),
].join('\n');

/** The download link only works when the release really holds the APK. */
export const RELEASE_CHECK_STEP_NAME = 'Check the published download';

export const RELEASE_CHECK_STEP = [
  `      - name: ${RELEASE_CHECK_STEP_NAME}`,
  '        env:',
  '          GH_TOKEN: ${{ secrets.GITHUB_TOKEN }}',
  '          BUILD_ID: ${{ github.event.client_payload.build_id }}',
  '        run: |',
  ...[
    'set -euo pipefail',
    'SIZE=$(gh release view "build-$BUILD_ID" --json assets --jq \'.assets[] | select(.name=="app.apk") | .size\' | head -1)',
    'if [ -z "$SIZE" ] || [ "$SIZE" -lt 100000 ]; then',
    '  echo "INSTALL_ERROR=The release has no usable app.apk, so the download link would not install." >> "$GITHUB_ENV"',
    '  echo "::error::The release has no usable app.apk, so the download link would not install."',
    '  exit 1',
    'fi',
    'echo "The download link serves app.apk ($SIZE bytes)."',
  ].join('\n').split('\n').map((line) => `          ${line}`),
].join('\n');

const FAILURE_PAYLOAD = /^ {10,14}-d ".*The compiler runner failed.*$/m;

/** Carries the install-check reason to the app instead of a generic message. */
const FAILURE_PAYLOAD_LINE =
  '            -d "$(node -e \'console.log(JSON.stringify({secret:process.env.WEBHOOK_SECRET,build_id:process.env.BUILD_ID,status:"failed",message:process.env.INSTALL_ERROR||"The compiler runner failed - open the Actions log for this run."}))\')"';

export function installerCheckPresent(text: string) {
  return String(text).includes(INSTALLER_CHECK_STEP_NAME);
}

export function releaseCheckPresent(text: string) {
  return String(text).includes(RELEASE_CHECK_STEP_NAME);
}

/** Adds the pre-publish validation and the published-download check. */
export function ensureInstallerChecks(text: string) {
  let source = String(text);
  let changes = 0;
  const publish = '      - name: Publish the APK as a public release';
  if (!installerCheckPresent(source) && source.includes(publish)) {
    source = source.replace(publish, () => `${INSTALLER_CHECK_STEP}\n\n${publish}`);
    changes += 1;
  }
  const callback = '      - name: Tell MyApps the build succeeded';
  if (!releaseCheckPresent(source) && installerCheckPresent(source) && source.includes(callback)) {
    source = source.replace(callback, () => `${RELEASE_CHECK_STEP}\n\n${callback}`);
    changes += 1;
  }
  return { text: source, changes };
}

/** Reports the install-check reason, not just "the runner failed". */
export function ensureFailureDetail(text: string) {
  const source = String(text);
  if (source.includes('process.env.INSTALL_ERROR') || !FAILURE_PAYLOAD.test(source)) {
    return { text: source, changes: 0 };
  }
  return { text: source.replace(FAILURE_PAYLOAD, () => FAILURE_PAYLOAD_LINE), changes: 1 };
}

export function versionStepPresent(text: string) {
  return String(text).includes('Stamp the app version');
}

export function signingStepPresent(text: string) {
  return String(text).includes('Keep the same signing key');
}

/** Keeps the signing step tolerant of an ignored keystore path or empty diff. */
const SIGNING_FIXES: [string, string][] = [
  ['git add keystore/debug.keystore', 'git add -f keystore/debug.keystore'],
  [
    'commit -m "Store the app signing key so updates install over each other" >/dev/null',
    'commit -m "Store the app signing key so updates install over each other" >/dev/null || true',
  ],
];

/** Adds the update support steps to a workflow that predates app versions. */
export function ensureBuildSteps(text: string) {
  let source = String(text);
  let changes = 0;
  const anchor = VERSION_STEP_ANCHORS.find((line) => source.includes(line));
  if (!anchor) return { text: source, changes: 0 };
  if (!signingStepPresent(source)) {
    source = source.replace(anchor, () => `${SIGNING_STEP}\n${anchor}`);
    changes += 1;
  }
  for (const [from, to] of SIGNING_FIXES) {
    if (source.includes(to)) continue;
    if (!source.includes(from)) continue;
    source = source.replace(from, to);
    changes += 1;
  }
  if (!versionStepPresent(source)) {
    source = source.replace(anchor, () => `${VERSION_STEP}\n${anchor}`);
    changes += 1;
  }
  // Offline codebase builds need the archive prepared into wrapper/www.
  const upgraded = upgradeLocalOriginSteps(source);
  source = upgraded.text;
  changes += upgraded.changes;
  // Every release is signed with the key kept in the repository.
  const signed = ensureSignedApk(source);
  source = signed.text;
  changes += signed.changes;
  // The published file is checked before a phone ever sees it.
  const checks = ensureInstallerChecks(source);
  source = checks.text;
  changes += checks.changes;
  const detail = ensureFailureDetail(source);
  source = detail.text;
  changes += detail.changes;
  return { text: source, changes };
}

/**
 * The legacy iOS job only posted a notice that signing was missing. Replace it
 * with the signed macOS job, and leave any workflow whose iOS job is followed by
 * further jobs untouched so custom pipelines keep working.
 */
export function ensureIosSigning(text: string) {
  const source = String(text);
  const start = source.indexOf('  ios:\n');
  if (start < 0) return { text: source, changes: 0 };
  const job = source.slice(start);
  if (iosSigningPresent(job)) return { text: source, changes: 0 };
  const furtherJobs = job
    .split('\n')
    .slice(1)
    .filter((line) => /^ {2}[A-Za-z0-9_-]+:\s*$/.test(line));
  if (furtherJobs.length > 0) return { text: source, changes: 0 };
  return { text: `${source.slice(0, start)}${IOS_SIGNING_JOB}\n`, changes: 1 };
}

/**
 * Swaps the codebase step for the current version, so repositories set up with
 * an older bundle routine pick up the fix on their next build.
 */
function upgradeLocalOriginSteps(text: string) {
  let source = String(text);
  const before = source;
  // Remove managed bundle/verification steps before reinserting the current pair.
  source = source.replace(
    /^ {6}- name: (?:Bundle the uploaded codebase for offline use|Verify the local bundle server|Add the Android TV wrapper|Keep links and downloads inside the app|Apply the app permissions|Add the bottom navigation tabs|Add the offline retry page)\r?\n[\s\S]*?(?=^ {6}- name:|^ {2}[\w-]+:|(?![\s\S]))/gm,
    ''
  );
  // The in-app browser is installed into the native wrapper on every build, so
  // links and downloads stay inside the app on both Android and iOS.
  const androidAnchor = '      - name: Compile the APK';
  if (source.includes(androidAnchor)) {
    source = source.replace(
      androidAnchor,
      () => `${MOBILE_ZIP_STEP}\n\n${ANDROID_TV_STEP}\n\n${MOBILE_BROWSER_STEP}\n\n${PERMISSIONS_STEP}\n\n${BOTTOM_NAV_STEP}\n\n${OFFLINE_PAGE_STEP}\n\n${androidAnchor}`
    );
  }
  // Apple signing is maintained by the compiler: the legacy notice-only job is
  // swapped for the signed macOS job, then the ZIP bundle step is re-added above
  // its compile step.
  const signedJob = ensureIosSigning(source);
  source = signedJob.text;
  const iosCompile = source.match(/^ {6}- name: .*?(?:Compile.*iOS|Build.*iOS|Archive.*iOS).*$/m);
  if (iosCompile) {
    source = source.replace(
      iosCompile[0],
      () => `${MOBILE_ZIP_STEP}\n\n${MOBILE_BROWSER_STEP}\n\n${PERMISSIONS_STEP}\n\n${BOTTOM_NAV_STEP}\n\n${OFFLINE_PAGE_STEP}\n\n${iosCompile[0]}`
    );
  }
  const runName = 'run-name: "MyApps ${{ github.event.client_payload.build_id }} (${{ github.event.client_payload.platform }})"';
  if (!/^run-name:/m.test(source)) source = source.replace(/^(name:.*)$/m, `$1\n${runName}`);
  return { text: source, changes: source === before ? 0 : 1 };
}

/**
 * Brings the workflow in the template repository up to date: neutral loading
 * backgrounds plus the version stamping step. One commit covers both fixes.
 */
export async function syncRepoWorkflow(config, path: string = WORKFLOW_PATH) {
  const file = await readWorkflow(config, path);
  if (!file.ok) return { ok: false, changes: 0, error: `GitHub responded ${file.status}` };
  if (!file.present) return { ok: false, changes: 0, error: 'No workflow file found in the repository.' };
  const neutralized = neutralizeBackgrounds(file.text);
  const steps = ensureBuildSteps(neutralized.text);
  const changes = neutralized.changes + steps.changes;
  if (
    !steps.text.includes('MYAPPS_LOCAL_ORIGIN_VERIFIED') ||
    !steps.text.includes('MYAPPS_APP_ENTRYPOINT') ||
    !steps.text.includes('Verify the local bundle server')
  ) {
    return { ok: false, changes: 0, error: 'This mobile workflow has no supported compilation anchor. Install the current MyApps wrapper template before building a ZIP.' };
  }
  if (changes === 0) return { ok: true, changes: 0, error: '' };
  const written = await writeWorkflow(config, path, steps.text, file.sha);
  return { ok: written.ok, changes: written.ok ? changes : 0, error: written.error };
}

/** Every native background the workflow paints while the website loads. */
export function backgroundLines(text: string) {
  return String(text)
    .split('\n')
    .filter((line) => /backgroundColor|windowBackground|theme_color/.test(line))
    .map((line) => line.trim())
    .slice(0, 12);
}