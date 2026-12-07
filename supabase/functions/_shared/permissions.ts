/**
 * Per-app permissions: what a build declares to the operating system and what
 * it asks the user for at runtime. The selection travels with the app config,
 * so two apps from the same account keep their own capabilities.
 */

import { scriptFile } from './workflowScripts.ts';

export const PERMISSION_KEYS = ['push', 'camera', 'microphone', 'location', 'photos'];

/** Which platform can actually grant each capability. */
export const PERMISSION_PLATFORMS: Record<string, string[]> = {
  push: ['android', 'android_tv', 'ios', 'windows', 'macos', 'linux'],
  camera: ['android', 'ios'],
  microphone: ['android', 'ios'],
  location: ['android', 'ios'],
  photos: ['android', 'ios'],
};

/** Android manifest declarations, in the order they are written. */
export const ANDROID_PERMISSIONS: Record<string, string[]> = {
  push: ['android.permission.POST_NOTIFICATIONS'],
  camera: ['android.permission.CAMERA'],
  microphone: ['android.permission.RECORD_AUDIO'],
  location: ['android.permission.ACCESS_COARSE_LOCATION', 'android.permission.ACCESS_FINE_LOCATION'],
  photos: ['android.permission.READ_MEDIA_IMAGES', 'android.permission.READ_EXTERNAL_STORAGE'],
};

/** iOS usage descriptions: without these the system refuses the request outright. */
export const IOS_USAGE: Record<string, [string, string]> = {
  camera: ['NSCameraUsageDescription', 'This app uses the camera when you take a photo or scan a document.'],
  microphone: ['NSMicrophoneUsageDescription', 'This app uses the microphone when you record audio.'],
  location: ['NSLocationWhenInUseUsageDescription', 'This app uses your location while you are using it.'],
  photos: ['NSPhotoLibraryUsageDescription', 'This app lets you choose photos from your library.'],
};

/** Keeps only known capabilities, in catalog order. */
export function normalizePermissions(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  const wanted = value.map((item) => String(item));
  return PERMISSION_KEYS.filter((key) => wanted.includes(key));
}

/** The subset a target can grant; anything else is left out of that build. */
export function permissionsFor(platform: string, permissions: unknown): string[] {
  return normalizePermissions(permissions).filter((key) =>
    (PERMISSION_PLATFORMS[key] || []).includes(platform)
  );
}

/**
 * Runtime half: the page asks for a capability only when it needs one, and a
 * refused permission resolves false instead of blocking the app. The enabled
 * list arrives in `window.__myappsPermissionsEnabled`, written next to this file.
 *
 * A WebView only exposes a device capability after the app itself holds the
 * runtime permission, so every request goes through the native bridge first.
 */
export const PERMISSIONS_RUNTIME_SCRIPT = String.raw`
(function () {
  if (window.__myappsPermissionsRuntime) return;
  window.__myappsPermissionsRuntime = true;

  var enabled = Array.isArray(window.__myappsPermissionsEnabled) ? window.__myappsPermissionsEnabled : [];

  function allowed(value) {
    return value === true || value === 'granted';
  }

  function bridge() {
    try {
      return window.MyAppsPermissionsBridge || null;
    } catch (error) {
      return null;
    }
  }

  function nativeGranted(name) {
    var native = bridge();
    if (!native || typeof native.has !== 'function') return null;
    try {
      return native.has(name) === true;
    } catch (error) {
      return null;
    }
  }

  // The device dialog pauses the page, so the answer is read back from the app.
  function waitForGrant(name, timeout) {
    var started = Date.now();
    return new Promise(function (resolve) {
      (function poll() {
        if (nativeGranted(name) === true) return resolve(true);
        if (Date.now() - started > timeout) return resolve(false);
        window.setTimeout(poll, 250);
      })();
    });
  }

  // Returns null when this build has no native bridge (a plain browser shell).
  function askNative(name) {
    var native = bridge();
    if (!native || typeof native.request !== 'function') return null;
    try {
      native.request(name);
    } catch (error) {
      return null;
    }
    return waitForGrant(name, 15000);
  }

  function askPushInPage() {
    try {
      if (window.Notification && window.Notification.requestPermission) {
        return Promise.resolve(window.Notification.requestPermission()).then(allowed, function () { return false; });
      }
    } catch (error) {}
    return Promise.resolve(false);
  }

  function askMedia(kind) {
    var constraints = kind === 'camera' ? { video: true } : { audio: true };
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return Promise.resolve(false);
      return navigator.mediaDevices.getUserMedia(constraints).then(function (stream) {
        stream.getTracks().forEach(function (track) { track.stop(); });
        return true;
      }, function () { return false; });
    } catch (error) {
      return Promise.resolve(false);
    }
  }

  function askLocation() {
    try {
      if (!navigator.geolocation) return Promise.resolve(false);
      return new Promise(function (resolve) {
        navigator.geolocation.getCurrentPosition(
          function () { resolve(true); },
          function () { resolve(false); },
          { timeout: 15000 }
        );
      });
    } catch (error) {
      return Promise.resolve(false);
    }
  }

  function request(name) {
    if (enabled.indexOf(name) === -1) return Promise.resolve(false);
    if (name === 'push') {
      var nativePush = askNative('push');
      if (!nativePush) return askPushInPage();
      return nativePush.then(function (granted) {
        if (!granted) return false;
        // The page's own Notification API is asked too; the app holds it either way.
        return askPushInPage().then(function () { return true; });
      });
    }
    if (name === 'camera' || name === 'microphone') {
      var media = function () { return askMedia(name); };
      var nativeMedia = askNative(name);
      return nativeMedia ? nativeMedia.then(function (granted) { return granted ? media() : false; }) : media();
    }
    if (name === 'location') {
      var nativeLocation = askNative('location');
      return nativeLocation
        ? nativeLocation.then(function (granted) { return granted ? askLocation() : false; })
        : askLocation();
    }
    // The library is read when a file is picked; the device may ask first.
    if (name === 'photos') return askNative('photos') || Promise.resolve(true);
    return Promise.resolve(false);
  }

  /** Every capability this build was configured with, asked for in one pass. */
  function requestAll() {
    var order = ['push', 'location', 'photos', 'camera', 'microphone'];
    var queue = order.filter(function (name) { return enabled.indexOf(name) !== -1; });
    return queue.reduce(function (chain, name) {
      return chain.then(function () { return request(name); });
    }, Promise.resolve(true));
  }

  window.MyAppsPermissions = {
    enabled: enabled,
    has: function (name) { return enabled.indexOf(name) !== -1; },
    request: request,
    requestAll: requestAll
  };

  // A capability switched on for the app is asked for the first time the app
  // opens, so the selection is a real device prompt and not only a line in the
  // manifest. It is asked once per build of the app; a permission that is
  // already granted never shows a dialog again.
  var ASKED_KEY = 'myappsPermissionsAsked';
  // A new build of the app asks once more, so a permission that was refused (or
  // an app installed over an older build) is offered again on the update.
  var ASKED_VERSION = String(window.__myappsPermissionsVersion || '1');
  function askedAlready() {
    try { return window.localStorage.getItem(ASKED_KEY) === ASKED_VERSION; } catch (error) { return false; }
  }
  function markAsked() {
    try { window.localStorage.setItem(ASKED_KEY, ASKED_VERSION); } catch (error) {}
  }
  if (enabled.length && !askedAlready()) {
    // The flag is written only after the device answered, so closing the app
    // mid-prompt still asks again the next time it opens.
    setTimeout(function () { requestAll().then(markAsked, markAsked); }, 1600);
  }
})();
`;

/**
 * Runs on the build runner after the native project exists: declares the
 * capabilities in the manifest / Info.plist and installs the Android bridge
 * that asks for notifications at runtime.
 */
export const PERMISSIONS_PATCH_SCRIPT = String.raw`
const fs = require('fs');
const path = require('path');

const configPath = '/tmp/myapps-permissions.json';
const config = fs.existsSync(configPath) ? JSON.parse(fs.readFileSync(configPath, 'utf8')) : {};
const target = config.target === 'ios' ? 'ios' : 'android';
const permissions = Array.isArray(config.permissions) ? config.permissions : [];

const ANDROID = {
  push: ['android.permission.POST_NOTIFICATIONS'],
  camera: ['android.permission.CAMERA'],
  microphone: ['android.permission.RECORD_AUDIO'],
  location: ['android.permission.ACCESS_COARSE_LOCATION', 'android.permission.ACCESS_FINE_LOCATION'],
  photos: ['android.permission.READ_MEDIA_IMAGES', 'android.permission.READ_EXTERNAL_STORAGE'],
};

const IOS = {
  camera: ['NSCameraUsageDescription', 'This app uses the camera when you take a photo or scan a document.'],
  microphone: ['NSMicrophoneUsageDescription', 'This app uses the microphone when you record audio.'],
  location: ['NSLocationWhenInUseUsageDescription', 'This app uses your location while you are using it.'],
  photos: ['NSPhotoLibraryUsageDescription', 'This app lets you choose photos from your library.'],
};

function warn(message) {
  console.log('::warning::' + message);
}

function patchManifest(entries) {
  const file = 'wrapper/android/app/src/main/AndroidManifest.xml';
  if (!fs.existsSync(file)) {
    warn('The Android manifest is missing, so permissions could not be declared.');
    return false;
  }
  let xml = fs.readFileSync(file, 'utf8');
  const missing = entries.filter((name) => !xml.includes('android:name="' + name + '"'));
  if (missing.length === 0) return true;
  const lines = missing
    .map((name) => '    <uses-permission android:name="' + name + '"' + (name.endsWith('READ_EXTERNAL_STORAGE') ? ' android:maxSdkVersion="32"' : '') + ' />')
    .join('\n');
  xml = xml.replace(/(<manifest\b[^>]*>)/, '$1\n' + lines);
  fs.writeFileSync(file, xml);
  console.log('MYAPPS_PERMISSIONS_MANIFEST ' + JSON.stringify(missing));
  return true;
}

function patchAndroidBridge(permissions) {
  // Every declared capability needs the bridge: a WebView cannot show the
  // device dialog for camera, microphone, location or photos on its own.
  const needsBridge = permissions.some((key) => ANDROID[key] && ANDROID[key].length > 0);
  if (!needsBridge) return true;
  const root = 'wrapper/android/app/src/main/java';
  const found = [];
  (function walk(dir) {
    if (!fs.existsSync(dir)) return;
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (entry.name === 'MainActivity.java') found.push(full);
    }
  })(root);
  if (found.length === 0) {
    warn('The Android wrapper has no MainActivity, so the permission prompt was skipped.');
    return false;
  }
  const activity = found[0];
  const folder = path.dirname(activity);
  const source = fs.readFileSync(activity, 'utf8');
  const packageName = (source.match(/^\s*package\s+([\w.]+)\s*;/m) || [])[1];
  if (!packageName) {
    warn('The Android MainActivity has no package name, so the permission prompt was skipped.');
    return false;
  }

  const bridge = [
    'package ' + packageName + ';',
    '',
    '/** Asks the device for a declared capability only when a page needs it. */',
    'public class MyAppsPermissions {',
    '  private final android.app.Activity activity;',
    '',
    '  public MyAppsPermissions(android.app.Activity activity) {',
    '    this.activity = activity;',
    '  }',
    '',
    '  @android.webkit.JavascriptInterface',
    '  public void requestPush() {',
    '    request("push");',
    '  }',
    '',
    '  @android.webkit.JavascriptInterface',
    '  public void request(String name) {',
    '    if (android.os.Build.VERSION.SDK_INT < 23) return;',
    '    String[] wanted = permissionsFor(name);',
    '    if (wanted.length == 0) return;',
    '    java.util.ArrayList<String> missing = new java.util.ArrayList<String>();',
    '    for (int i = 0; i < wanted.length; i++) {',
    '      if (activity.checkSelfPermission(wanted[i]) != android.content.pm.PackageManager.PERMISSION_GRANTED) {',
    '        missing.add(wanted[i]);',
    '      }',
    '    }',
    '    if (missing.isEmpty()) return;',
    '    try {',
    '      activity.requestPermissions(missing.toArray(new String[0]), 4711);',
    '    } catch (Exception error) {',
    '      // A device that cannot ask simply keeps the app running without it.',
    '    }',
    '  }',
    '',
    '  /** True once the device has granted at least one of the capability\'s permissions. */',
    '  @android.webkit.JavascriptInterface',
    '  public boolean has(String name) {',
    '    if (android.os.Build.VERSION.SDK_INT < 23) return true;',
    '    String[] wanted = permissionsFor(name);',
    '    if (wanted.length == 0) return true;',
    '    for (int i = 0; i < wanted.length; i++) {',
    '      if (activity.checkSelfPermission(wanted[i]) == android.content.pm.PackageManager.PERMISSION_GRANTED) return true;',
    '    }',
    '    return false;',
    '  }',
    '',
    '  private static String[] permissionsFor(String name) {',
    '    if ("push".equals(name)) {',
    '      return android.os.Build.VERSION.SDK_INT >= 33',
    '        ? new String[] { "android.permission.POST_NOTIFICATIONS" }',
    '        : new String[0];',
    '    }',
    '    if ("camera".equals(name)) return new String[] { android.Manifest.permission.CAMERA };',
    '    if ("microphone".equals(name)) return new String[] { android.Manifest.permission.RECORD_AUDIO };',
    '    if ("location".equals(name)) {',
    '      return new String[] {',
    '        android.Manifest.permission.ACCESS_FINE_LOCATION,',
    '        android.Manifest.permission.ACCESS_COARSE_LOCATION',
    '      };',
    '    }',
    '    if ("photos".equals(name)) {',
    '      return android.os.Build.VERSION.SDK_INT >= 33',
    '        ? new String[] { "android.permission.READ_MEDIA_IMAGES" }',
    '        : new String[] { android.Manifest.permission.READ_EXTERNAL_STORAGE };',
    '    }',
    '    return new String[0];',
    '  }',
    '}',
    '',
  ].join('\n');
  fs.writeFileSync(path.join(folder, 'MyAppsPermissions.java'), bridge);

  const MARKER = 'MYAPPS_PERMISSIONS_BRIDGE';
  if (!source.includes(MARKER)) {
    const setup = [
      '    // ' + MARKER + ': the page asks for a capability only when it needs one.',
      '    if (getBridge() != null && getBridge().getWebView() != null) {',
      '      getBridge().getWebView().addJavascriptInterface(new MyAppsPermissions(this), "MyAppsPermissionsBridge");',
      '    }',
    ].join('\n');
    if (!/super\.onCreate\s*\(\s*savedInstanceState\s*\)\s*;/.test(source)) {
      warn('The Android MainActivity has no onCreate to extend, so the permission prompt was skipped.');
      return false;
    }
    fs.writeFileSync(activity, source.replace(/(super\.onCreate\s*\(\s*savedInstanceState\s*\)\s*;)/, '$1\n' + setup));
  }
  console.log('MYAPPS_PERMISSIONS_ANDROID ' + JSON.stringify({ activity, bridge: true }));
  return true;
}

function patchPlist(entries) {
  const file = 'wrapper/ios/App/App/Info.plist';
  if (!fs.existsSync(file)) {
    warn('The iOS Info.plist is missing, so usage descriptions could not be declared.');
    return false;
  }
  let xml = fs.readFileSync(file, 'utf8');
  const missing = entries.filter(([key]) => !xml.includes('<key>' + key + '</key>'));
  if (missing.length === 0) return true;
  const block = missing.map(([key, text]) => '  <key>' + key + '</key>\n  <string>' + text + '</string>').join('\n');
  xml = xml.replace(/<\/dict>\s*<\/plist>\s*$/, block + '\n</dict>\n</plist>\n');
  fs.writeFileSync(file, xml);
  console.log('MYAPPS_PERMISSIONS_PLIST ' + JSON.stringify(missing.map(([key]) => key)));
  return true;
}

if (target === 'ios') {
  const entries = permissions.filter((key) => IOS[key]).map((key) => IOS[key]);
  if (entries.length === 0) {
    console.log('MYAPPS_PERMISSIONS_NONE');
  } else {
    patchPlist(entries);
  }
  // Push on iOS also needs an APNs key and the aps-environment entitlement.
  if (permissions.indexOf('push') !== -1) {
    console.log('::notice::Push delivery on iOS needs your APNs key configured for the bundle id.');
  }
} else {
  const names = [];
  permissions.forEach((key) => (ANDROID[key] || []).forEach((name) => names.indexOf(name) === -1 && names.push(name)));
  if (names.length === 0) {
    console.log('MYAPPS_PERMISSIONS_NONE');
  } else {
    patchManifest(names);
  }
  patchAndroidBridge(permissions);
}
`;

export const PERMISSIONS_STEP_NAME = 'Apply the app permissions';

/** Declares the chosen capabilities and installs the runtime request bridge. */
export const PERMISSIONS_STEP = [
  `      - name: ${PERMISSIONS_STEP_NAME}`,
  '        shell: bash',
  '        env:',
  '          PAYLOAD: ${{ toJson(github.event.client_payload) }}',
  '        run: |',
  ...[
    'set -euo pipefail',
    "PLATFORM=$(node -p 'JSON.parse(process.env.PAYLOAD||\"{}\").platform||\"android\"')",
    'if [ "$PLATFORM" = "ios" ]; then TARGET=ios; else TARGET=android; fi',
    "ENABLED=$(node -p 'const c=(JSON.parse(process.env.PAYLOAD||\"{}\").app_config||{}); JSON.stringify(Array.isArray(c.permissions)?c.permissions:[])')",
    'if [ "$ENABLED" = "[]" ]; then echo "No permissions requested for this build."; exit 0; fi',
    'echo "Permissions for $TARGET: $ENABLED"',
    `node -e 'const fs=require("fs");const c=(JSON.parse(process.env.PAYLOAD||"{}").app_config||{});const enabled=Array.isArray(c.permissions)?c.permissions:[];const version=String(c.version_name||"")+"+"+String(c.version_code||"");fs.writeFileSync("/tmp/myapps-permissions-enabled.js","window.__myappsPermissionsEnabled = "+JSON.stringify(enabled)+";\\nwindow.__myappsPermissionsVersion = "+JSON.stringify(version)+";\\n")'`,
    `node -e 'const fs=require("fs");const c=(JSON.parse(process.env.PAYLOAD||"{}").app_config||{});fs.writeFileSync("/tmp/myapps-permissions.json",JSON.stringify({target:process.argv[1],permissions:Array.isArray(c.permissions)?c.permissions:[]}))' "$TARGET"`,
    scriptFile('/tmp/myapps-permissions-runtime.js', PERMISSIONS_RUNTIME_SCRIPT),
    scriptFile('/tmp/myapps-permissions.cjs', PERMISSIONS_PATCH_SCRIPT),
    "mkdir -p wrapper/www",
    'if [ -f wrapper/www/myapps-browser.js ]; then cat /tmp/myapps-permissions-enabled.js /tmp/myapps-permissions-runtime.js >> wrapper/www/myapps-browser.js; else cat /tmp/myapps-permissions-enabled.js /tmp/myapps-permissions-runtime.js > wrapper/www/myapps-browser.js; fi',
    'node /tmp/myapps-permissions.cjs',
    '(cd wrapper && npx cap copy "$TARGET")',
    'echo "The app declares its permissions and asks for them at runtime."',
  ]
    .join('\n')
    .split('\n')
    .map((line) => `          ${line}`),
].join('\n');

export function permissionsStepPresent(text: string) {
  return String(text).includes(PERMISSIONS_STEP_NAME);
}
