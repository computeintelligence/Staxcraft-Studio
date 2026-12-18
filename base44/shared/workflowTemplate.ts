import { MOBILE_ZIP_STEP } from './mobileLocalOrigin.ts';
import { ANDROID_TV_STEP } from './androidTvWrapper.ts';
import { IOS_SIGNING_JOB, iosSigningPresent } from './iosSigning.ts';
export { MOBILE_ZIP_STEP } from './mobileLocalOrigin.ts';
export { ANDROID_TV_STEP } from './androidTvWrapper.ts';

export const WORKFLOW_PATH = '.github/workflows/build.yml';
const GITHUB_ACCEPT = 'application/vnd.github+json';

export function githubHeaders(token: string, extra: Record<string, string> = {}) {
  return {
    Authorization: `Bearer ${token}`,
    Accept: GITHUB_ACCEPT,
    'X-GitHub-Api-Version': '2022-11-28',
    'Content-Type': 'application/json',
    'User-Agent': 'MyApps-Converter',
    ...extra,
  };
}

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
  source = source.replace(/^ {6}- name: (?:Bundle the uploaded codebase for offline use|Verify the local bundle server|Add the Android TV wrapper)\r?\n[\s\S]*?(?=^ {6}- name:|^ {2}[\w-]+:|(?![\s\S]))/gm, '');
  const androidAnchor = '      - name: Compile the APK';
  if (source.includes(androidAnchor)) {
    source = source.replace(androidAnchor, () => `${MOBILE_ZIP_STEP}\n\n${ANDROID_TV_STEP}\n\n${androidAnchor}`);
  }
  // Apple signing is maintained by the compiler: the legacy notice-only job is
  // swapped for the signed macOS job, then the ZIP bundle step is re-added above
  // its compile step.
  const signedJob = ensureIosSigning(source);
  source = signedJob.text;
  const iosCompile = source.match(/^ {6}- name: .*?(?:Compile.*iOS|Build.*iOS|Archive.*iOS).*$/m);
  if (iosCompile) source = source.replace(iosCompile[0], () => `${MOBILE_ZIP_STEP}\n\n${iosCompile[0]}`);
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