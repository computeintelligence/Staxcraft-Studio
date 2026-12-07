import { scriptFile } from './workflowScripts.ts';
import { WATERMARK_SCRIPT } from './watermark.ts';

/**
 * The browser every installer ships. Links keep the user inside the app's own
 * WebView instead of being handed to the system browser, and a download is
 * passed to the native side so the file lands in the device's Downloads.
 *
 * It is injected into every page (bundled or remote) by the generated native
 * project, so a site the app wraps behaves the same as an offline bundle.
 */
export const IN_APP_BROWSER_SCRIPT = String.raw`
(function () {
  if (window.__myappsInAppBrowser) return;
  window.__myappsInAppBrowser = true;

  var DOWNLOAD = /\.(zip|rar|7z|tar|gz|tgz|bz2|xz|pdf|doc|docx|xls|xlsx|ppt|pptx|csv|txt|rtf|apk|ipa|dmg|pkg|exe|msi|appimage|deb|rpm|mp3|mp4|m4a|mov|avi|mkv|wav|flac|png|jpe?g|gif|webp|bmp|svg|epub|iso|bin)$/i;

  /** The native downloader on this platform, if the installer has one. */
  function deliver(url, name) {
    try {
      var android = window.MyAppsDownloadsBridge;
      if (android && typeof android.save === 'function') {
        android.save(url, name || '', navigator.userAgent || '');
        return true;
      }
      var handlers = window.webkit && window.webkit.messageHandlers;
      if (handlers && handlers.myappsDownloads) {
        handlers.myappsDownloads.postMessage(JSON.stringify({
          url: url,
          name: name || '',
          userAgent: navigator.userAgent || ''
        }));
        return true;
      }
    } catch (error) {
      return false;
    }
    return false;
  }

  function toDataUrl(blob, done) {
    try {
      var reader = new FileReader();
      reader.onload = function () { done(String(reader.result || '')); };
      reader.onerror = function () { done(''); };
      reader.readAsDataURL(blob);
    } catch (error) {
      done('');
    }
  }

  /**
   * Hands a file to the native side. A plain link goes straight through, while
   * a file the page built in the browser (blob:) is read into data first,
   * because the platform downloader cannot fetch a blob address.
   */
  function save(href, name) {
    if (/^data:/i.test(href)) return deliver(href, name);
    if (/^blob:/i.test(href)) {
      try {
        fetch(href)
          .then(function (response) { return response.blob(); })
          .then(function (blob) {
            toDataUrl(blob, function (data) {
              if (data) deliver(data, name || 'download');
            });
          })
          .catch(function () {});
        return true;
      } catch (error) {
        return false;
      }
    }
    if (/^https?:/i.test(href)) return deliver(href, name);
    return false;
  }

  function fileName(anchor, href) {
    var name = anchor.getAttribute('download');
    if (name) return name;
    try {
      return decodeURIComponent(new URL(href, window.location.href).pathname.split('/').pop() || '');
    } catch (error) {
      return '';
    }
  }

  function isDownload(anchor, href) {
    if (anchor.hasAttribute('download')) return true;
    if (/^blob:/i.test(href)) return true;
    if (/^data:/i.test(href)) return false;
    try {
      return DOWNLOAD.test(new URL(href, window.location.href).pathname);
    } catch (error) {
      return false;
    }
  }

  document.addEventListener('click', function (event) {
    var node = event.target;
    if (!node || !node.closest) return;
    var anchor = node.closest('a[href]');
    if (!anchor) return;
    var href = anchor.href;
    if (isDownload(anchor, href) && save(href, fileName(anchor, href))) {
      event.preventDefault();
      return;
    }
    if (anchor.target && anchor.target !== '_self' && /^https?:/i.test(href)) {
      event.preventDefault();
      window.location.href = href;
    }
  }, true);

  var open = window.open;
  window.open = function (url) {
    var href = String(url || '');
    if (href && DOWNLOAD.test(href) && save(href, '')) return window;
    if (href && /^https?:/i.test(href)) {
      window.location.href = href;
      return window;
    }
    return open ? open.apply(window, arguments) : null;
  };
})();
`;

/**
 * Patches the generated Capacitor project so navigation never leaves the app
 * and downloads are saved by the platform. Runs on the build runner, after the
 * native project exists and before it is compiled.
 */
const PATCH_SCRIPT = String.raw`
const fs = require('fs');
const path = require('path');

const target = process.argv[2] === 'ios' ? 'ios' : 'android';
const runtime = fs.readFileSync('/tmp/myapps-in-app-browser.js', 'utf8');
const MARKER = 'MYAPPS_IN_APP_BROWSER';

function fail(message) {
  console.log('::error::' + message);
  process.exit(1);
}

// 1. Capacitor hands a navigation to the system browser unless its host is in
//    allowNavigation. "*" keeps every page - and every window.open - inside the
//    app's own WebView on both Android and iOS.
const configFile = 'wrapper/capacitor.config.json';
if (!fs.existsSync(configFile)) fail('The Capacitor configuration is missing, so the app cannot keep links inside it.');
const config = JSON.parse(fs.readFileSync(configFile, 'utf8'));
config.server = config.server || {};
config.server.allowNavigation = ['*'];
fs.writeFileSync(configFile, JSON.stringify(config, null, 2));

// 2. The link runtime travels with the web assets so the native side can inject
//    it into the bundled site and into a wrapped remote website alike.
fs.mkdirSync('wrapper/www', { recursive: true });
fs.writeFileSync('wrapper/www/myapps-browser.js', runtime);

function walk(dir, match) {
  if (!fs.existsSync(dir)) return [];
  const found = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) found.push(...walk(full, match));
    else if (match(entry.name)) found.push(full);
  }
  return found;
}

function patchAndroid() {
  const root = 'wrapper/android/app/src/main/java';
  const mainActivities = walk(root, (name) => name === 'MainActivity.java');
  if (mainActivities.length === 0) {
    console.log('::warning::The Android wrapper has no MainActivity to extend - links may still leave the app.');
    return false;
  }
  const activity = mainActivities[0];
  const folder = path.dirname(activity);
  const source = fs.readFileSync(activity, 'utf8');
  const packageName = (source.match(/^\s*package\s+([\w.]+)\s*;/m) || [])[1];
  if (!packageName) fail('The Android MainActivity has no package name.');

  const downloads = path.join(folder, 'MyAppsDownloads.java');
  fs.writeFileSync(
    downloads,
    [
      'package ' + packageName + ';',
      '',
      'import android.app.DownloadManager;',
      'import android.content.BroadcastReceiver;',
      'import android.content.ContentValues;',
      'import android.content.Context;',
      'import android.content.Intent;',
      'import android.content.IntentFilter;',
      'import android.net.Uri;',
      'import android.os.Build;',
      'import android.os.Environment;',
      'import android.provider.MediaStore;',
      'import android.util.Base64;',
      'import android.webkit.CookieManager;',
      'import android.webkit.DownloadListener;',
      'import android.webkit.URLUtil;',
      'import android.widget.Toast;',
      'import java.io.ByteArrayOutputStream;',
      'import java.io.File;',
      'import java.io.FileOutputStream;',
      'import java.io.InputStream;',
      'import java.io.OutputStream;',
      'import java.net.URLDecoder;',
      'import java.nio.charset.StandardCharsets;',
      '',
      '/** Saves files opened in the app browser into the device Downloads folder. */',
      'public class MyAppsDownloads implements DownloadListener {',
      '    private final Context context;',
      '',
      '    public MyAppsDownloads(Context context) {',
      '        this.context = context;',
      '    }',
      '',
      '    /** The in-app link runtime shipped with the web assets. */',
      '    public static String readBrowserScript(Context context) {',
      '        try (InputStream input = context.getAssets().open("public/myapps-browser.js")) {',
      '            ByteArrayOutputStream out = new ByteArrayOutputStream();',
      '            byte[] buffer = new byte[4096];',
      '            int read;',
      '            while ((read = input.read(buffer)) != -1) out.write(buffer, 0, read);',
      '            return new String(out.toByteArray(), StandardCharsets.UTF_8);',
      '        } catch (Exception error) {',
      '            return null;',
      '        }',
      '    }',
      '',
      '    @Override',
      '    public void onDownloadStart(String url, String userAgent, String contentDisposition, String mimeType, long contentLength) {',
      '        save(url, URLUtil.guessFileName(url, contentDisposition, mimeType), userAgent);',
      '    }',
      '',
      '    /** Saves one file: a link through the platform downloader, or a page-built file from its data. */',
      '    public void save(final String url, final String name, final String userAgent) {',
      '        new android.os.Handler(android.os.Looper.getMainLooper()).post(new Runnable() {',
      '            @Override',
      '            public void run() {',
      '                saveNow(url, name, userAgent);',
      '            }',
      '        });',
      '    }',
      '',
      '    private void saveNow(String url, String name, String userAgent) {',
      '        if (url == null || url.isEmpty()) return;',
      '        if (url.startsWith("data:")) {',
      '            saveData(url, name);',
      '            return;',
      '        }',
      '        if (!url.startsWith("http://") && !url.startsWith("https://")) {',
      '            toast("This download could not be started.");',
      '            return;',
      '        }',
      '        try {',
      '            String fileName = cleanName(name);',
      '            DownloadManager.Request request = new DownloadManager.Request(Uri.parse(url));',
      '            String cookies = CookieManager.getInstance().getCookie(url);',
      '            if (cookies != null) request.addRequestHeader("Cookie", cookies);',
      '            if (userAgent != null && !userAgent.isEmpty()) request.addRequestHeader("User-Agent", userAgent);',
      '            request.setTitle(fileName);',
      '            request.setDescription("Saved to Downloads");',
      '            request.setNotificationVisibility(DownloadManager.Request.VISIBILITY_VISIBLE_NOTIFY_COMPLETED);',
      '            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {',
      '                request.setDestinationInExternalPublicDir(Environment.DIRECTORY_DOWNLOADS, fileName);',
      '            } else {',
      '                // Older Androids need the public folder permission; the app folder never does.',
      '                request.setDestinationInExternalFilesDir(context, Environment.DIRECTORY_DOWNLOADS, fileName);',
      '            }',
      '            DownloadManager manager = (DownloadManager) context.getSystemService(Context.DOWNLOAD_SERVICE);',
      '            long id = manager.enqueue(request);',
      '            toast("Download started - " + fileName);',
      '            watch(id, fileName);',
      '        } catch (Exception error) {',
      '            toast("Download failed - the file could not be saved.");',
      '        }',
      '    }',
      '',
      '    /** Tells the user when a download handed to the system has finished. */',
      '    private void watch(final long id, final String fileName) {',
      '        try {',
      '            BroadcastReceiver receiver = new BroadcastReceiver() {',
      '                @Override',
      '                public void onReceive(Context ctx, Intent intent) {',
      '                    long done = intent.getLongExtra(DownloadManager.EXTRA_DOWNLOAD_ID, -1);',
      '                    if (done != id) return;',
      '                    toast("Download complete - " + fileName + " is in Downloads");',
      '                    try {',
      '                        ctx.unregisterReceiver(this);',
      '                    } catch (Exception ignored) {',
      '                        // Already unregistered with the activity.',
      '                    }',
      '                }',
      '            };',
      '            context.registerReceiver(receiver, new IntentFilter(DownloadManager.ACTION_DOWNLOAD_COMPLETE));',
      '        } catch (Exception error) {',
      '            // The system notification still reports the finished file.',
      '        }',
      '    }',
      '',
      '    /** A file the page built in the browser arrives as a data: address. */',
      '    private void saveData(final String dataUrl, final String name) {',
      '        toast("Download started - " + cleanName(name));',
      '        new Thread(new Runnable() {',
      '            @Override',
      '            public void run() {',
      '                saveDataNow(dataUrl, name);',
      '            }',
      '        }).start();',
      '    }',
      '',
      '    private void saveDataNow(String dataUrl, String name) {',
      '        try {',
      '            int comma = dataUrl.indexOf(",");',
      '            if (comma < 0) throw new IllegalArgumentException("no payload");',
      '            String meta = dataUrl.substring(5, comma);',
      '            String payload = dataUrl.substring(comma + 1);',
      '            byte[] bytes = meta.endsWith(";base64")',
      '                ? Base64.decode(payload, Base64.DEFAULT)',
      '                : URLDecoder.decode(payload, "UTF-8").getBytes(StandardCharsets.UTF_8);',
      '            write(cleanName(name), meta.split(";")[0], bytes);',
      '        } catch (Exception error) {',
      '            toast("Download failed - the file could not be saved.");',
      '        }',
      '    }',
      '',
      '    private void write(String fileName, String mimeType, byte[] bytes) {',
      '        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {',
      '            try {',
      '                ContentValues values = new ContentValues();',
      '                values.put(MediaStore.Downloads.DISPLAY_NAME, fileName);',
      '                if (mimeType != null && !mimeType.isEmpty()) values.put(MediaStore.Downloads.MIME_TYPE, mimeType);',
      '                values.put(MediaStore.Downloads.IS_PENDING, 1);',
      '                Uri target = context.getContentResolver().insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, values);',
      '                if (target == null) throw new IllegalStateException("no target");',
      '                OutputStream out = context.getContentResolver().openOutputStream(target);',
      '                if (out == null) throw new IllegalStateException("no stream");',
      '                try {',
      '                    out.write(bytes);',
      '                } finally {',
      '                    out.close();',
      '                }',
      '                values.clear();',
      '                values.put(MediaStore.Downloads.IS_PENDING, 0);',
      '                context.getContentResolver().update(target, values, null, null);',
      '                toast("Download complete - " + fileName + " is in Downloads");',
      '                return;',
      '            } catch (Exception error) {',
      '                // Falls through to the app own folder below.',
      '            }',
      '        }',
      '        try {',
      '            File folder = context.getExternalFilesDir(Environment.DIRECTORY_DOWNLOADS);',
      '            if (folder == null) folder = context.getFilesDir();',
      '            if (!folder.exists() && !folder.mkdirs()) throw new IllegalStateException("no folder");',
      '            File target = new File(folder, fileName);',
      '            FileOutputStream out = new FileOutputStream(target);',
      '            try {',
      '                out.write(bytes);',
      '            } finally {',
      '                out.close();',
      '            }',
      '            toast("Download complete - " + fileName + " is saved");',
      '        } catch (Exception error) {',
      '            toast("Download failed - the file could not be saved.");',
      '        }',
      '    }',
      '',
      '    /** Keeps the saved file name to one safe path segment. */',
      '    private String cleanName(String name) {',
      '        String value = name == null ? "" : name.trim();',
      '        value = value.replaceAll("[/:*?\\"<>|]", "_");',
      '        if (value.isEmpty() || value.equals(".") || value.equals("..")) return "download";',
      '        return value;',
      '    }',
      '',
      '    private void toast(final String message) {',
      '        new android.os.Handler(android.os.Looper.getMainLooper()).post(new Runnable() {',
      '            @Override',
      '            public void run() {',
      '                Toast.makeText(context, message, Toast.LENGTH_SHORT).show();',
      '            }',
      '        });',
      '    }',
      '}',
      '',
    ].join('\n')
  );

  // The page runtime hands generated files (blob: and data: addresses) here.
  fs.writeFileSync(
    path.join(folder, 'MyAppsDownloadsBridge.java'),
    [
      'package ' + packageName + ';',
      '',
      'import android.content.Context;',
      'import android.webkit.JavascriptInterface;',
      '',
      '/** Handed to the page so a file the site builds in the browser is saved too. */',
      'public class MyAppsDownloadsBridge {',
      '    private final MyAppsDownloads downloads;',
      '',
      '    public MyAppsDownloadsBridge(Context context) {',
      '        this.downloads = new MyAppsDownloads(context);',
      '    }',
      '',
      '    @JavascriptInterface',
      '    public void save(String url, String name, String userAgent) {',
      '        downloads.save(url, name, userAgent);',
      '    }',
      '}',
      '',
    ].join('\n')
  );

  if (!source.includes(MARKER)) {
    const setup = [
      '    // ' + MARKER + ': links stay in this WebView, files save to Downloads and sign-ins stick.',
      '    android.webkit.WebView myappsWebView = getBridge().getWebView();',
      '    if (myappsWebView != null) {',
      '      myappsWebView.getSettings().setSupportMultipleWindows(false);',
      '      android.webkit.CookieManager myappsCookies = android.webkit.CookieManager.getInstance();',
      '      myappsCookies.setAcceptCookie(true);',
      '      myappsCookies.setAcceptThirdPartyCookies(myappsWebView, true);',
      '      myappsWebView.addJavascriptInterface(new MyAppsDownloadsBridge(this), "MyAppsDownloadsBridge");',
      '      myappsWebView.setDownloadListener(new MyAppsDownloads(this));',
      '      final String myappsScript = MyAppsDownloads.readBrowserScript(this);',
      '      if (myappsScript != null) {',
      '        getBridge().addWebViewListener(new com.getcapacitor.WebViewListener() {',
      '          @Override',
      '          public void onPageLoaded(android.webkit.WebView view) {',
      '            view.evaluateJavascript(myappsScript, null);',
      '            android.webkit.CookieManager.getInstance().flush();',
      '          }',
      '        });',
      '      }',
      '    }',
    ].join('\n');

    let patched = source;
    if (/super\.onCreate\s*\(\s*savedInstanceState\s*\)\s*;/.test(source)) {
      patched = source.replace(/(super\.onCreate\s*\(\s*savedInstanceState\s*\)\s*;)/, '$1\n' + setup);
    } else if (/class\s+MainActivity\s+extends\s+BridgeActivity\s*\{\s*\}/.test(source)) {
      patched = source.replace(
        /class\s+MainActivity\s+extends\s+BridgeActivity\s*\{\s*\}/,
        [
          'class MainActivity extends BridgeActivity {',
          '  @Override',
          '  public void onCreate(android.os.Bundle savedInstanceState) {',
          '    super.onCreate(savedInstanceState);',
          setup,
          '  }',
          '}',
        ].join('\n')
      );
    } else {
      fail('The Android MainActivity could not be extended with the in-app browser.');
    }
    fs.writeFileSync(activity, patched);
  }

  // Downloads on Android 9 and older need this to write to the public folder.
  const manifest = 'wrapper/android/app/src/main/AndroidManifest.xml';
  let xml = fs.readFileSync(manifest, 'utf8');
  if (!xml.includes('WRITE_EXTERNAL_STORAGE')) {
    xml = xml.replace(
      /(<manifest\b[^>]*>)/,
      '$1\n    <uses-permission android:name="android.permission.WRITE_EXTERNAL_STORAGE" android:maxSdkVersion="28" />'
    );
    fs.writeFileSync(manifest, xml);
  }
  console.log('MYAPPS_BROWSER_READY ' + JSON.stringify({ target: 'android', activity, downloads: true }));
  return true;
}

function patchIos() {
  const appDelegate = 'wrapper/ios/App/App/AppDelegate.swift';
  if (!fs.existsSync(appDelegate)) {
    console.log('::warning::The iOS wrapper has no AppDelegate to extend - links may still leave the app.');
    return false;
  }
  let swift = fs.readFileSync(appDelegate, 'utf8');
  if (!/^\s*import WebKit\s*$/m.test(swift)) {
    swift = /^\s*import\s+Capacitor\s*$/m.test(swift)
      ? swift.replace(/^(\s*import\s+Capacitor\s*$)/m, '$1\nimport WebKit')
      : swift.replace(/^(\s*import\s+UIKit\s*$)/m, '$1\nimport WebKit');
  }
  if (!swift.includes(MARKER)) {
    swift += [
      '',
      '// ' + MARKER + ': every link opens inside this app and downloads are saved to Files.',
      '@objc(MyAppsBrowserViewController)',
      'public class MyAppsBrowserViewController: CAPBridgeViewController, WKScriptMessageHandler, URLSessionDownloadDelegate {',
      '  private var dialog: UIAlertController?',
      '  private lazy var downloadSession: URLSession = URLSession(configuration: .default, delegate: self, delegateQueue: .main)',
      '',
      '  private func browserScript() -> String? {',
      '    guard let file = Bundle.main.path(forResource: "myapps-browser", ofType: "js", inDirectory: "public") else { return nil }',
      '    return try? String(contentsOfFile: file, encoding: .utf8)',
      '  }',
      '',
      '  override public func webViewConfiguration(for instanceConfiguration: InstanceConfiguration) -> WKWebViewConfiguration {',
      '    let configuration = super.webViewConfiguration(for: instanceConfiguration)',
      '    configuration.userContentController.add(self, name: "myappsDownloads")',
      '    if let script = browserScript() {',
      '      let userScript = WKUserScript(source: script, injectionTime: .atDocumentStart, forMainFrameOnly: true)',
      '      configuration.userContentController.addUserScript(userScript)',
      '    }',
      '    return configuration',
      '  }',
      '',
      '  public func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {',
      '    guard message.name == "myappsDownloads", let text = message.body as? String else { return }',
      '    var link = text',
      '    var requested = ""',
      '    if let data = text.data(using: .utf8), let payload = try? JSONSerialization.jsonObject(with: data) as? [String: Any] {',
      '      link = payload["url"] as? String ?? ""',
      '      requested = payload["name"] as? String ?? ""',
      '    }',
      '    if link.hasPrefix("data:") {',
      '      let builtName = safeName(requested.isEmpty ? "download" : requested)',
      '      show(title: "Download started", message: builtName)',
      '      save(dataUrl: link, name: builtName)',
      '      return',
      '    }',
      '    guard let url = URL(string: link) else { return }',
      '    let name = safeName(requested.isEmpty ? url.lastPathComponent : requested)',
      '    show(title: "Downloading", message: name)',
      '    let task = downloadSession.downloadTask(with: url)',
      '    task.taskDescription = name',
      '    task.resume()',
      '  }',
      '',
      '  private func safeName(_ name: String) -> String {',
      '    let cleaned = name.replacingOccurrences(of: "/", with: "_").trimmingCharacters(in: .whitespacesAndNewlines)',
      '    return cleaned.isEmpty ? "download" : cleaned',
      '  }',
      '',
      '  /** Saves a file the page built in the browser from its data: address. */',
      '  private func save(dataUrl: String, name: String) {',
      '    guard let comma = dataUrl.firstIndex(of: ",") else {',
      '      finish(title: "Download failed", message: "The file could not be saved.")',
      '      return',
      '    }',
      '    let meta = String(dataUrl[dataUrl.index(dataUrl.startIndex, offsetBy: 5)..<comma])',
      '    let payload = String(dataUrl[dataUrl.index(after: comma)...])',
      '    var bytes: Data? = nil',
      '    if meta.hasSuffix(";base64") {',
      '      bytes = Data(base64Encoded: payload)',
      '    } else if let decoded = payload.removingPercentEncoding {',
      '      bytes = decoded.data(using: .utf8)',
      '    }',
      '    guard let content = bytes, let folder = FileManager.default.urls(for: .documentDirectory, in: .userDomainMask).first else {',
      '      finish(title: "Download failed", message: "The file could not be saved.")',
      '      return',
      '    }',
      '    let fileName = safeName(name)',
      '    do {',
      '      try content.write(to: folder.appendingPathComponent(fileName), options: .atomic)',
      '      finish(title: "Download complete", message: fileName + " is saved in the Files app.")',
      '    } catch {',
      '      finish(title: "Download failed", message: "The file could not be saved.")',
      '    }',
      '  }',
      '',
      '  private func show(title: String, message: String) {',
      '    DispatchQueue.main.async {',
      '      if let dialog = self.dialog {',
      '        dialog.title = title',
      '        dialog.message = message',
      '        return',
      '      }',
      '      let dialog = UIAlertController(title: title, message: message, preferredStyle: .alert)',
      '      dialog.addAction(UIAlertAction(title: "Hide", style: .cancel, handler: { _ in self.dialog = nil }))',
      '      self.present(dialog, animated: true, completion: { self.dialog = dialog })',
      '    }',
      '  }',
      '',
      '  private func finish(title: String, message: String) {',
      '    DispatchQueue.main.async {',
      '      self.dialog?.dismiss(animated: true, completion: { self.dialog = nil })',
      '      let dialog = UIAlertController(title: title, message: message, preferredStyle: .alert)',
      '      dialog.addAction(UIAlertAction(title: "OK", style: .default, handler: nil))',
      '      self.present(dialog, animated: true, completion: nil)',
      '    }',
      '  }',
      '',
      '  public func urlSession(_ session: URLSession, downloadTask: URLSessionDownloadTask, didWriteData bytesWritten: Int64, totalBytesWritten: Int64, totalBytesExpectedToWrite: Int64) {',
      '    guard totalBytesExpectedToWrite > 0 else { return }',
      '    let percent = Int((Double(totalBytesWritten) / Double(totalBytesExpectedToWrite)) * 100)',
      '    show(title: "Downloading", message: (downloadTask.taskDescription ?? "file") + " - " + String(percent) + "%")',
      '  }',
      '',
      '  public func urlSession(_ session: URLSession, downloadTask: URLSessionDownloadTask, didFinishDownloadingTo location: URL) {',
      '    let name = downloadTask.taskDescription ?? "download"',
      '    guard let folder = FileManager.default.urls(for: .documentDirectory, in: .userDomainMask).first else {',
      '      finish(title: "Download failed", message: "The file could not be saved.")',
      '      return',
      '    }',
      '    var target = folder.appendingPathComponent(name)',
      '    let base = target.deletingPathExtension().lastPathComponent',
      '    let extensionName = target.pathExtension',
      '    var index = 1',
      '    while FileManager.default.fileExists(atPath: target.path) {',
      '      target = folder.appendingPathComponent(base + " (" + String(index) + ")" + (extensionName.isEmpty ? "" : "." + extensionName))',
      '      index += 1',
      '    }',
      '    do {',
      '      try FileManager.default.moveItem(at: location, to: target)',
      '      finish(title: "Download complete", message: name + " is saved in the Files app.")',
      '    } catch {',
      '      finish(title: "Download failed", message: "The file could not be saved.")',
      '    }',
      '  }',
      '',
      '  public func urlSession(_ session: URLSession, task: URLSessionTask, didCompleteWithError error: Error?) {',
      '    guard error != nil else { return }',
      '    finish(title: "Download failed", message: "Check the connection and try again.")',
      '  }',
      '}',
      '',
    ].join('\n');
    fs.writeFileSync(appDelegate, swift);
  }

  // The storyboard must instantiate the browser view controller, not the plain one.
  const storyboards = walk('wrapper/ios/App/App', (name) => name === 'Main.storyboard');
  let wired = false;
  for (const storyboard of storyboards) {
    let xml = fs.readFileSync(storyboard, 'utf8');
    if (xml.includes('MyAppsBrowserViewController')) {
      wired = true;
      continue;
    }
    // No customModule: the class lives in the app's own target, so Interface
    // Builder resolves it in whatever module the generated project uses.
    const next = xml.replace(
      /customClass="CAPBridgeViewController"(\s+customModule="Capacitor")?(\s+customModuleProvider="target")?/,
      'customClass="MyAppsBrowserViewController" customModuleProvider="target"'
    );
    if (next !== xml) {
      fs.writeFileSync(storyboard, next);
      wired = true;
    }
  }
  if (!wired) {
    console.log('::warning::The iOS storyboard could not be pointed at the in-app browser.');
    return false;
  }

  // Saved downloads are visible in the Files app next to the app.
  const plist = 'wrapper/ios/App/App/Info.plist';
  if (fs.existsSync(plist)) {
    let xml = fs.readFileSync(plist, 'utf8');
    const keys = ['UIFileSharingEnabled', 'LSSupportsOpeningDocumentsInPlace'];
    const missing = keys.filter((key) => !xml.includes('<key>' + key + '</key>'));
    if (missing.length) {
      const entries = missing
        .map((key) => '  <key>' + key + '</key>\n  <true/>')
        .join('\n');
      xml = xml.replace(/<\/dict>\s*<\/plist>\s*$/, entries + '\n</dict>\n</plist>\n');
      fs.writeFileSync(plist, xml);
    }
  }
  console.log('MYAPPS_BROWSER_READY ' + JSON.stringify({ target: 'ios', storyboard: true, downloads: true }));
  return true;
}

// A wrapper that cannot be extended is reported above; the build still runs so
// the installer is produced with the platform's standard link handling.
if (target === 'ios') patchIos();
else patchAndroid();
`;

/** Name of the step that installs the in-app browser into a wrapper. */
export const MOBILE_BROWSER_STEP_NAME = 'Keep links and downloads inside the app';

export const MOBILE_BROWSER_STEP = [
  `      - name: ${MOBILE_BROWSER_STEP_NAME}`,
  '        shell: bash',
  '        env:',
  '          PAYLOAD: ${{ toJson(github.event.client_payload) }}',
  '        run: |',
  ...['set -euo pipefail',
    "PLATFORM=$(node -p 'JSON.parse(process.env.PAYLOAD||\"{}\").platform||\"android\"')",
    'if [ "$PLATFORM" = "ios" ]; then TARGET=ios; else TARGET=android; fi',
    'mkdir -p wrapper/www',
    scriptFile('/tmp/myapps-in-app-browser.js', IN_APP_BROWSER_SCRIPT),
    scriptFile('/tmp/myapps-watermark.js', WATERMARK_SCRIPT),
    // The Free-plan badge travels with the link runtime, so every page the app
    // shows carries it and a paid plan simply leaves it out.
    'WATERMARK=$(node -p \'const c=(JSON.parse(process.env.PAYLOAD||"{}").app_config||{}); c.watermark===false?"0":"1"\')',
    'if [ "$WATERMARK" = "1" ]; then cat /tmp/myapps-watermark.js >> /tmp/myapps-in-app-browser.js; fi',
    scriptFile('/tmp/myapps-native-browser.cjs', PATCH_SCRIPT),
    'node /tmp/myapps-native-browser.cjs "$TARGET"',
    '(cd wrapper && npx cap copy "$TARGET")',
  ]
    .join('\n')
    .split('\n')
    .map((line) => `          ${line}`),
].join('\n');

export function mobileBrowserStepPresent(text: string) {
  return String(text).includes(MOBILE_BROWSER_STEP_NAME);
}
