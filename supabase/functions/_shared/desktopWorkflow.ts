import { unpackCodebaseStep } from './zipBundle.ts';
import { readWorkflow, writeWorkflow } from './workflowTemplate.ts';
import { scriptFile } from './workflowScripts.ts';
import { ELECTRON_LOCAL_ORIGIN_SCRIPT, ELECTRON_VERIFY_SCRIPT } from './electronLocalOrigin.ts';
import {
  ELECTRON_BROWSER_CHROME_HTML,
  ELECTRON_BROWSER_PRELOAD_SCRIPT,
  ELECTRON_BROWSER_SCRIPT,
} from './electronBrowserChrome.ts';
import { RUNTIME_CONFIG_SCRIPT } from './siteOrigin.ts';
import { SUPABASE_ENV_SCRIPT } from './supabaseEnv.ts';
import { WATERMARK_SCRIPT } from './watermark.ts';
import { PERMISSIONS_RUNTIME_SCRIPT } from './permissions.ts';

/** Indent an embedded script into the workflow's bash block. */
function indented(source: string) {
  return source.split('\n').map((line) => '          ' + line).join('\n');
}

export const DESKTOP_WORKFLOW_PATH = '.github/workflows/desktop.yml';

export const DESKTOP_PLATFORMS = ['windows', 'macos', 'linux'];

/** File extension electron-builder produces per operating system. */
export const PLATFORM_EXTENSIONS = {
  windows: 'exe',
  macos: 'dmg',
  linux: 'AppImage',
};

/**
 * Offline assets live in desktop/app and are served from a secure standard
 * myapps://localhost origin with document-only SPA fallback.
 */
const UNPACK_STEP = unpackCodebaseStep(
  'Unpack the uploaded codebase',
  'desktop/app',
  [
    scriptFile('/tmp/myapps-runtime-config.cjs', RUNTIME_CONFIG_SCRIPT),
    'node /tmp/myapps-runtime-config.cjs desktop/app',
    scriptFile('/tmp/myapps-supabase-env.cjs', SUPABASE_ENV_SCRIPT),
    'node /tmp/myapps-supabase-env.cjs desktop/app',
    'echo "The installers ship the app files, so they run without a connection."',
  ].join('\n')
);

/**
 * One job per operating system. Every job wraps the website (or the uploaded
 * codebase) in an Electron window, lets electron-builder produce the installer,
 * publishes it as this build's own release and reports back to the app.
 */
const JOB_STEPS = `    steps:
      - name: Set up Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '20'

      - name: Create the desktop shell
        shell: bash
        env:
          PAYLOAD: \${{ toJson(github.event.client_payload) }}
        run: |
          set -euo pipefail
          mkdir -p desktop/app
          APP_NAME=$(node -p 'const p=JSON.parse(process.env.PAYLOAD||"{}"); (p.app_name||"Desktop App").slice(0,60)')
          TARGET_URL=$(node -p 'const p=JSON.parse(process.env.PAYLOAD||"{}"); p.build_type==="zip"?"":p.target_url||""')
          SLUG=$(node -p 'const p=JSON.parse(process.env.PAYLOAD||"{}"); String(p.app_name||"app").toLowerCase().replace(/[^a-z0-9]+/g,"")||"app"')
          # The Free-plan badge is part of the shell; a paid plan turns it off.
          WATERMARK=$(node -p 'const c=(JSON.parse(process.env.PAYLOAD||"{}").app_config||{}); c.watermark===false?"false":"true"')
          PERMISSIONS=$(node -p 'const c=(JSON.parse(process.env.PAYLOAD||"{}").app_config||{}); JSON.stringify(Array.isArray(c.permissions)?c.permissions:[])')
          cat > desktop/config.json <<JSON
          {
            "targetUrl": "$TARGET_URL",
            "appName": "$APP_NAME",
            "permissions": $PERMISSIONS,
            "watermark": $WATERMARK
          }
          JSON
${indented(scriptFile('desktop/local-origin.cjs', ELECTRON_LOCAL_ORIGIN_SCRIPT))}
${indented(scriptFile('desktop/verify-bundle.cjs', ELECTRON_VERIFY_SCRIPT))}
${indented(scriptFile('desktop/browser.cjs', ELECTRON_BROWSER_SCRIPT))}
${indented(scriptFile('desktop/browser-preload.cjs', ELECTRON_BROWSER_PRELOAD_SCRIPT))}
${indented(scriptFile('desktop/browser.html', ELECTRON_BROWSER_CHROME_HTML))}
${indented(scriptFile('desktop/watermark.js', WATERMARK_SCRIPT))}
${indented(scriptFile('desktop/permissions.js', PERMISSIONS_RUNTIME_SCRIPT))}
          cat > desktop/main.js <<'JS'
          const { app, BrowserWindow, protocol, session, shell } = require('electron');
          const fs = require('fs');
          const path = require('path');
          const config = require('./config.json');
          const local = require('./local-origin.cjs');
          const createBrowser = require('./browser.cjs');
          const verifying = process.argv.includes('--verify-local-bundle');
          protocol.registerSchemesAsPrivileged([{ scheme: local.SCHEME, privileges: local.privileges }]);
          // Nothing in the installed app may hand a web page to the system
          // browser. Web links are opened as tabs by browser.cjs; every other
          // window request is refused here, before a page can escape the shell.
          app.on('web-contents-created', (_event, contents) => {
            contents.setWindowOpenHandler((details) => {
              const target = String(details.url || '');
              if (/^(?:mailto|tel|sms):/i.test(target)) shell.openExternal(target);
              return { action: 'deny' };
            });
          });
          const startUrl = config.targetUrl || local.ORIGIN;
          let localSession;
          let splash;
          // A splash window is shown only when the build shipped splash artwork.
          function showSplash() {
            if (verifying) return;
            if (!fs.existsSync(path.join(__dirname, 'splash.png'))) return;
            splash = new BrowserWindow({
              width: 600, height: 400, frame: false, resizable: false, backgroundColor: '#ffffff',
              webPreferences: { contextIsolation: true, nodeIntegration: false, sandbox: true },
            });
            splash.loadFile(path.join(__dirname, 'splash.html'));
          }
          function closeSplash() {
            if (!splash) return;
            if (!splash.isDestroyed()) splash.destroy();
            splash = null;
          }
          // The installed app opens as a tabbed browser: the tab strip and
          // address bar are this window, every tab is a real Chromium view.
          function openBrowser() {
            createBrowser({
              config,
              local,
              localSession,
              startUrl,
              chromePath: path.join(__dirname, 'browser.html'),
              preloadPath: path.join(__dirname, 'browser-preload.cjs'),
              onReady: closeSplash,
            });
          }
          // The runner probe loads the offline bundle on a plain window.
          function verifyLocalBundle() {
            const win = new BrowserWindow({
              width: 1200, height: 820, show: false,
              webPreferences: { session: localSession, contextIsolation: true, nodeIntegration: false, sandbox: true },
            });
            return require('./verify-bundle.cjs')(win, localSession, local.ORIGIN).then(
              () => app.exit(0),
              (error) => { console.error(error); app.exit(1); }
            );
          }
          app.whenReady().then(async () => {
            localSession = session.fromPartition(verifying ? 'myapps-verification' : 'persist:myapps');
            if (!config.targetUrl) {
              local.installLocalOrigin(localSession, path.join(__dirname, 'app'));
              console.log('MYAPPS_LOCAL_ORIGIN_CONFIGURED ' + local.ORIGIN);
            }
            if (verifying) return verifyLocalBundle();
            showSplash();
            openBrowser();
          }).catch((error) => { console.error(error); app.exit(1); });
          app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
          app.on('activate', () => {
            if (localSession && BrowserWindow.getAllWindows().length === 0) openBrowser();
          });
          JS
          cat > desktop/splash.html <<'HTML'
          <!doctype html>
          <html>
            <head>
              <meta charset="utf-8" />
              <style>
                html, body { margin: 0; height: 100%; background: #ffffff; }
                body { display: flex; align-items: center; justify-content: center; }
                img { max-width: 100%; max-height: 100%; object-fit: contain; display: block; }
              </style>
            </head>
            <body><img src="splash.png" alt="" /></body>
          </html>
          HTML
          cat > desktop/package.json <<JSON
          {
            "name": "$SLUG",
            "productName": "$APP_NAME",
            "version": "1.0.0",
            "main": "main.js",
            "author": "MyApps Converter",
            "description": "$APP_NAME",
            "build": {
              "files": ["main.js", "browser.cjs", "browser.html", "browser-preload.cjs", "watermark.js", "permissions.js", "local-origin.cjs", "verify-bundle.cjs", "config.json", "splash.html", "splash.*", "app/**/*"],
              "appId": "com.myapps.$SLUG",
              "productName": "$APP_NAME",
              "directories": { "output": "dist" },
              "win": { "target": "nsis" },
              "mac": { "target": "dmg", "category": "public.app-category.productivity" },
              "linux": { "target": "AppImage", "category": "Utility" }
            },
            "devDependencies": { "electron": "^33.0.0", "electron-builder": "^25.0.0" }
          }
          JSON
          node -e 'JSON.parse(require("fs").readFileSync("desktop/package.json","utf8"))'
          echo "Desktop shell ready for $APP_NAME"

${UNPACK_STEP}

      # Installers carry the app's own artwork. electron-builder converts the
      # square PNG into the format each operating system needs.
      - name: Apply the app icon
        shell: bash
        env:
          PAYLOAD: \${{ toJson(github.event.client_payload) }}
        run: |
          set -euo pipefail
          ICON_URL=$(node -p 'const c=(JSON.parse(process.env.PAYLOAD||"{}").app_config||{}); c.logo_url||""')
          if [ -z "$ICON_URL" ]; then
            echo "No app icon was uploaded - using the default artwork."
            exit 0
          fi
          # The Windows packager only reads real PNG artwork of at least 256x256;
          # anything else aborts packaging, so the icon is checked before use.
          PNG_CHECK='const fs=require("fs");const b=fs.readFileSync("desktop/icon.png");const sig=b[0]===0x89&&b[1]===0x50&&b[2]===0x4e&&b[3]===0x47;const w=sig?b.readUInt32BE(16):0;const h=sig?b.readUInt32BE(20):0;process.exit(sig&&w>=256&&h>=256?0:1)'
          if curl -sSL --fail "$ICON_URL" -o desktop/icon.png && node -e "$PNG_CHECK"; then
            node -e 'const fs=require("fs");const p="desktop/package.json";const pkg=JSON.parse(fs.readFileSync(p,"utf8"));pkg.build.icon="icon.png";fs.writeFileSync(p,JSON.stringify(pkg,null,2));'
            echo "Applied the uploaded app icon"
          else
            rm -f desktop/icon.png
            echo "::warning::The uploaded artwork is not a PNG of at least 256x256 - using the default artwork."
          fi

      # A splash screen is applied where the desktop runtime shows one: the
      # Electron shell paints it while the main window loads.
      - name: Apply the splash screen
        shell: bash
        env:
          PAYLOAD: \${{ toJson(github.event.client_payload) }}
        run: |
          set -euo pipefail
          SPLASH_URL=$(node -p 'const c=(JSON.parse(process.env.PAYLOAD||"{}").app_config||{}); c.splash_screen_url||""')
          if [ -z "$SPLASH_URL" ]; then
            echo "No splash screen was uploaded - the app opens straight into its window."
            exit 0
          fi
          if curl -sSL --fail "$SPLASH_URL" -o desktop/splash.png; then
            echo "Applied the uploaded splash screen"
          else
            echo "::warning::The splash screen could not be downloaded - the app starts without one."
          fi

      - name: Install desktop tools
        shell: bash
        working-directory: desktop
        run: npm install --no-audit --no-fund

      - name: Verify the local bundle server
        if: github.event.client_payload.build_type == 'zip'
        shell: bash
        working-directory: desktop
        run: |
          set -euo pipefail
          if [ "\${RUNNER_OS}" = "Linux" ]; then
            # This flag is confined to the disposable hosted runner probe.
            # Installed apps retain Chromium's sandbox and normal web security.
            xvfb-run -a npx electron . --no-sandbox --verify-local-bundle
          else
            npx electron . --verify-local-bundle
          fi

      - name: Package the installer
        shell: bash
        working-directory: desktop
        run: npx electron-builder __TARGET__ --publish never

      - name: Publish the installer
        shell: bash
        env:
          GH_TOKEN: \${{ secrets.GITHUB_TOKEN }}
          PAYLOAD: \${{ toJson(github.event.client_payload) }}
        run: |
          set -euo pipefail
          TAG=$(node -p 'JSON.parse(process.env.PAYLOAD||"{}").release_tag')
          BUILD_ID=$(node -p 'JSON.parse(process.env.PAYLOAD||"{}").build_id')
          FILE=""
          for candidate in desktop/dist/*.__EXT__; do
            [ -f "$candidate" ] || continue
            case "$candidate" in *.blockmap) continue ;; esac
            FILE="$candidate"
            break
          done
          if [ -z "$FILE" ]; then
            echo "::error::The installer was not produced by the packaging step."
            ls -1 desktop/dist || true
            exit 1
          fi
          gh release create "$TAG" "$FILE" --repo "\${{ github.repository }}" --title "Desktop build $BUILD_ID" --notes "Compiled by MyApps Converter" >/dev/null || gh release upload "$TAG" "$FILE" --repo "\${{ github.repository }}" --clobber
          # GitHub rewrites characters it does not keep in an asset name (spaces
          # become dots), so the link is read back from the published release
          # instead of being guessed from the local file name.
          ASSET_JQ='[.assets[] | select(.name | ascii_downcase | endswith(".__EXT__"))][0]'
          FILE_NAME=$(gh release view "$TAG" --repo "\${{ github.repository }}" --json assets --jq "$ASSET_JQ.name")
          ARTIFACT_URL=$(gh release view "$TAG" --repo "\${{ github.repository }}" --json assets --jq "$ASSET_JQ.browser_download_url")
          if [ -z "$FILE_NAME" ] || [ -z "$ARTIFACT_URL" ]; then
            echo "::warning::The published installer could not be read back - using the local file name."
            FILE_NAME=$(basename "$FILE" | tr ' ' '.')
            ARTIFACT_URL="https://github.com/\${{ github.repository }}/releases/download/$TAG/$FILE_NAME"
          fi
          echo "FILE_NAME=$FILE_NAME" >> "$GITHUB_ENV"
          echo "ARTIFACT_URL=$ARTIFACT_URL" >> "$GITHUB_ENV"
          echo "Published $FILE_NAME"

      - name: Tell MyApps the build succeeded
        if: success()
        shell: bash
        env:
          CALLBACK_URL: \${{ github.event.client_payload.callback_url }}
          WEBHOOK_SECRET: \${{ secrets.WEBHOOK_SECRET }}
          PAYLOAD: \${{ toJson(github.event.client_payload) }}
        run: |
          BUILD_ID=$(node -p 'JSON.parse(process.env.PAYLOAD||"{}").build_id')
          PLATFORM=$(node -p 'JSON.parse(process.env.PAYLOAD||"{}").platform')
          curl -sS -X POST "$CALLBACK_URL" -H "Content-Type: application/json" -H "x-webhook-secret: $WEBHOOK_SECRET" -d "{\\"secret\\":\\"$WEBHOOK_SECRET\\",\\"build_id\\":\\"$BUILD_ID\\",\\"platform\\":\\"$PLATFORM\\",\\"status\\":\\"success\\",\\"artifact_url\\":\\"$ARTIFACT_URL\\",\\"file_name\\":\\"$FILE_NAME\\"}"

      - name: Tell MyApps the build failed
        if: failure()
        shell: bash
        env:
          CALLBACK_URL: \${{ github.event.client_payload.callback_url }}
          WEBHOOK_SECRET: \${{ secrets.WEBHOOK_SECRET }}
          PAYLOAD: \${{ toJson(github.event.client_payload) }}
        run: |
          BUILD_ID=$(node -p 'JSON.parse(process.env.PAYLOAD||"{}").build_id')
          PLATFORM=$(node -p 'JSON.parse(process.env.PAYLOAD||"{}").platform')
          curl -sS -X POST "$CALLBACK_URL" -H "Content-Type: application/json" -H "x-webhook-secret: $WEBHOOK_SECRET" -d "{\\"secret\\":\\"$WEBHOOK_SECRET\\",\\"build_id\\":\\"$BUILD_ID\\",\\"platform\\":\\"$PLATFORM\\",\\"status\\":\\"failed\\",\\"message\\":\\"The desktop compiler stopped - open the Actions log for this run.\\"}"
`;

function jobBlock(id: string, platform: string, runner: string, target: string, ext: string) {
  return `  ${id}:
    if: github.event.client_payload.platform == '${platform}'
    runs-on: ${runner}
${JOB_STEPS.replaceAll('__TARGET__', target).replaceAll('__EXT__', ext)}`;
}

export const DESKTOP_WORKFLOW_YML = `name: Build desktop app
run-name: "MyApps \${{ github.event.client_payload.build_id }} (\${{ github.event.client_payload.platform }})"

on:
  repository_dispatch:
    types: [build_desktop_app]

permissions:
  contents: write

env:
  CSC_IDENTITY_AUTO_DISCOVERY: 'false'

jobs:
${jobBlock('windows', 'windows', 'windows-latest', '--win nsis', 'exe')}
${jobBlock('macos', 'macos', 'macos-latest', '--mac dmg', 'dmg')}
${jobBlock('linux', 'linux', 'ubuntu-latest', '--linux AppImage', 'AppImage')}`;

/** Installs or refreshes the desktop workflow so dispatching always has a runner. */
export async function syncDesktopWorkflow(config, path: string = DESKTOP_WORKFLOW_PATH) {
  const file = await readWorkflow(config, path);
  if (!file.ok) return { ok: false, changed: false, error: `GitHub responded ${file.status}` };
  if (file.present && file.text.trim() === DESKTOP_WORKFLOW_YML.trim()) {
    return { ok: true, changed: false, error: '' };
  }
  const written = await writeWorkflow(config, path, DESKTOP_WORKFLOW_YML, file.sha);
  return { ok: written.ok, changed: written.ok, error: written.error };
}