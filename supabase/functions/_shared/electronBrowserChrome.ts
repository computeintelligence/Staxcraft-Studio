/**
 * The in-app browser every desktop installer opens. The main window runs the
 * tab strip and address bar (browser.html) while each tab is a real Chromium
 * WebContentsView, so a link opened from the app stays inside the app instead
 * of being handed to the system browser.
 *
 * Downloads are saved into the device's normal Downloads folder and their
 * progress is shown in the browser chrome (browser.html) rather than a modal
 * dialog, so a file always lands where the user can find it.
 *
 * The three scripts are written into desktop/ by the build workflow, next to
 * main.js, and are packaged into the installer.
 */

/** Main process: tab lifecycle, navigation, downloads and the chrome state. */
export const ELECTRON_BROWSER_SCRIPT = String.raw`
const fs = require('fs');
const path = require('path');
const { app, BrowserWindow, WebContentsView, ipcMain, shell } = require('electron');

/** Tab strip (40) + toolbar (44). Mirrored by the layout in browser.html. */
const CHROME_HEIGHT = 84;
const STATE_CHANNEL = 'myapps-browser:state';
const SEARCH_URL = 'https://duckduckgo.com/?q=';
const DOWNLOAD_LIMIT = 12;
/** Schemes the operating system owns; a page never hands these to the browser. */
const EXTERNAL_SCHEME = /^(?:mailto|tel|sms|intent|market|whatsapp|skype|zoommtg|magnet):/i;

/** Turns address-bar text into something Chromium can load. */
function normalizeInput(input) {
  const value = String(input || '').trim();
  if (!value) return '';
  if (/^[a-z][a-z0-9+.-]*:/i.test(value)) return value;
  if (/^localhost(?::\d+)?(?:[/?#]|$)/i.test(value)) return 'http://' + value;
  if (/\s/.test(value) || !value.includes('.')) return SEARCH_URL + encodeURIComponent(value);
  return 'https://' + value;
}

/** A free path in the user's Downloads folder, never overwriting a file. */
function downloadTarget(name) {
  const folder = app.getPath('downloads');
  const safe = String(name || 'download').replace(/[\\/:*?"<>|]+/g, '_').trim() || 'download';
  const parsed = path.parse(safe);
  let candidate = path.join(folder, safe);
  let index = 1;
  while (fs.existsSync(candidate)) {
    candidate = path.join(folder, parsed.name + ' (' + index + ')' + parsed.ext);
    index += 1;
  }
  return candidate;
}

/** One live browser per window; IPC handlers are installed once per process. */
let current = null;

/** The Free-plan badge the build wrote next to main.js, or an empty string. */
function watermarkScript() {
  try {
    return fs.readFileSync(path.join(__dirname, 'watermark.js'), 'utf8');
  } catch (error) {
    return '';
  }
}

/** The runtime permission requests the build wrote next to main.js. */
function permissionsScript(list) {
  try {
    const runtime = fs.readFileSync(path.join(__dirname, 'permissions.js'), 'utf8');
    return 'window.__myappsPermissionsEnabled = ' + JSON.stringify(list) + ';\n' + runtime;
  } catch (error) {
    return '';
  }
}

function createBrowser(options) {
  const { config, local, localSession, startUrl, chromePath, preloadPath, onReady } = options;
  const tabs = [];
  const downloads = [];
  let win = null;
  let activeId = null;
  let sequence = 0;
  let downloadSequence = 0;
  let chromeLoaded = false;
  let painted = false;
  let revealed = false;
  let chromeHeight = CHROME_HEIGHT;

  // The bundled-app origin is an implementation detail, not something a user
  // types, so it stays out of the address bar.
  const addressValue = (url) => (!url || url.startsWith(local.ORIGIN) ? '' : url);

  function activeTab() {
    return tabs.find((tab) => tab.id === activeId) || null;
  }

  function snapshot() {
    const tab = activeTab();
    const history = tab ? tab.view.webContents.navigationHistory : null;
    return {
      tabs: tabs.map((item) => ({ id: item.id, title: item.title || 'New tab', loading: item.loading })),
      activeId,
      address: tab ? addressValue(tab.url) : '',
      canGoBack: !!history && history.canGoBack(),
      canGoForward: !!history && history.canGoForward(),
      loading: !!tab && tab.loading,
      downloads: downloads.slice(0, DOWNLOAD_LIMIT).map((item) => ({
        id: item.id,
        name: item.name,
        state: item.state,
        received: item.received,
        total: item.total,
        saved: !!item.savedPath,
      })),
      activeDownloads: downloads.filter((item) => item.state === 'progressing' || item.state === 'paused').length,
    };
  }

  function publish() {
    if (!win || win.isDestroyed() || !chromeLoaded) return;
    win.webContents.send(STATE_CHANNEL, snapshot());
  }

  function layout() {
    const tab = activeTab();
    if (!tab || !win || win.isDestroyed()) return;
    const size = win.getContentSize();
    tab.view.setBounds({
      x: 0,
      y: chromeHeight,
      width: size[0],
      height: Math.max(0, size[1] - chromeHeight),
    });
  }

  function reveal() {
    if (!win || revealed || !chromeLoaded || !painted) return;
    revealed = true;
    if (onReady) onReady();
    win.show();
    const tab = activeTab();
    if (tab) tab.view.webContents.focus();
  }

  // Files opened from a page go to the user's Downloads folder. Progress and
  // failures are published to the chrome so nothing downloads invisibly.
  function installDownloads(browserSession) {
    if (!browserSession || browserSession.__myappsDownloads) return;
    browserSession.__myappsDownloads = true;
    browserSession.on('will-download', (_event, item) => {
      const entry = {
        id: ++downloadSequence,
        name: item.getFilename() || 'download',
        state: 'progressing',
        received: 0,
        total: item.getTotalBytes() || 0,
        savedPath: '',
        item,
      };
      downloads.unshift(entry);
      if (downloads.length > DOWNLOAD_LIMIT * 2) downloads.length = DOWNLOAD_LIMIT * 2;
      try {
        entry.savedPath = downloadTarget(entry.name);
        item.setSavePath(entry.savedPath);
      } catch (error) {
        entry.state = 'interrupted';
        publish();
        return;
      }
      item.on('updated', () => {
        entry.received = item.getReceivedBytes();
        entry.total = item.getTotalBytes() || entry.total;
        if (entry.state !== 'completed' && entry.state !== 'cancelled' && entry.state !== 'interrupted') {
          entry.state = item.isPaused() ? 'paused' : 'progressing';
        }
        publish();
      });
      item.once('done', (_event, state) => {
        entry.received = item.getReceivedBytes();
        entry.savedPath = item.getSavePath() || entry.savedPath;
        entry.state = state === 'completed' ? 'completed' : state === 'cancelled' ? 'cancelled' : 'interrupted';
        entry.item = null;
        publish();
      });
      publish();
    });
  }

  function downloadAction(id, action) {
    const entry = downloads.find((item) => item.id === Number(id));
    if (!entry) return;
    if (action === 'cancel') {
      if (entry.item) entry.item.cancel();
      return;
    }
    if (action === 'open' && entry.savedPath) shell.openPath(entry.savedPath);
    else if (action === 'reveal' && entry.savedPath) shell.showItemInFolder(entry.savedPath);
  }

  /** Removes finished entries from the list; running downloads stay. */
  function clearDownloads() {
    for (let index = downloads.length - 1; index >= 0; index -= 1) {
      const state = downloads[index].state;
      if (state !== 'progressing' && state !== 'paused') downloads.splice(index, 1);
    }
    publish();
  }

  function createTab(input) {
    const url = normalizeInput(input) || startUrl;
    const view = new WebContentsView({
      webPreferences: { session: localSession, contextIsolation: true, nodeIntegration: false, sandbox: true },
    });
    const tab = { id: ++sequence, view, url, title: 'New tab', loading: true, attached: false };
    tabs.push(tab);
    const contents = view.webContents;

    // Links open as tabs. A real popup (window.open, which sign-in flows use to
    // talk back to the page) becomes a native child window so window.opener
    // keeps working; anything that is not a web page goes to the OS.
    contents.setWindowOpenHandler((details) => {
      const target = details.url;
      if (details.disposition === 'new-window' && /^(?:https?:\/\/|about:blank$)/i.test(target)) {
        return {
          action: 'allow',
          overrideBrowserWindowOptions: {
            parent: win,
            width: 1000,
            height: 760,
            autoHideMenuBar: true,
            backgroundColor: '#ffffff',
            webPreferences: { session: localSession, contextIsolation: true, nodeIntegration: false, sandbox: true },
          },
        };
      }
      if (/^(?:https?|myapps):/i.test(target)) {
        createTab(target);
        return { action: 'deny' };
      }
      if (EXTERNAL_SCHEME.test(target)) shell.openExternal(target);
      return { action: 'deny' };
    });

    contents.on('will-navigate', (event, target) => {
      if (/^(?:https?|myapps):/i.test(target)) return;
      event.preventDefault();
      // Only hand a scheme the operating system owns to the OS; everything
      // else stays inside the app rather than escaping to another program.
      if (EXTERNAL_SCHEME.test(target)) shell.openExternal(target);
    });
    contents.on('page-title-updated', (_event, title) => {
      if (title) tab.title = title;
      publish();
    });
    contents.on('did-start-loading', () => {
      tab.loading = true;
      publish();
    });
    contents.on('did-stop-loading', () => {
      tab.loading = false;
      tab.url = contents.getURL() || tab.url;
      publish();
    });
    contents.on('did-navigate', (_event, target) => {
      tab.url = target;
      publish();
    });
    contents.on('did-navigate-in-page', (_event, target) => {
      tab.url = target;
      publish();
    });
    contents.on('did-fail-load', (_event, code, _description, target, isMainFrame) => {
      if (!isMainFrame || code === -3) return;
      tab.loading = false;
      if (target) tab.url = target;
      publish();
    });

    // Every page a tab shows carries the Free-plan badge; a paid plan leaves
    // config.watermark false and the page is never touched.
    if (config.watermark !== false) {
      contents.on('did-finish-load', () => {
        const script = watermarkScript();
        if (script) contents.executeJavaScript(script).catch(() => {});
      });
    }

    // Capabilities this app declared: the page may ask for them at runtime,
    // and a refused request never blocks the tab.
    const permissions = Array.isArray(config.permissions) ? config.permissions : [];
    if (permissions.length) {
      contents.on('did-finish-load', () => {
        const script = permissionsScript(permissions);
        if (script) contents.executeJavaScript(script).catch(() => {});
      });
    }

    contents.loadURL(url).catch(() => {});
    selectTab(tab.id);
    return tab;
  }

  function selectTab(id) {
    const next = tabs.find((tab) => tab.id === id);
    if (!next || !win || win.isDestroyed()) return;
    const previous = activeTab();
    if (previous && previous.id !== id && previous.attached) {
      win.contentView.removeChildView(previous.view);
      previous.attached = false;
    }
    activeId = id;
    if (!next.attached) {
      win.contentView.addChildView(next.view);
      next.attached = true;
    }
    layout();
    if (win.isVisible()) next.view.webContents.focus();
    win.setTitle(config.appName);
    publish();
  }

  function closeTab(id) {
    const index = tabs.findIndex((tab) => tab.id === id);
    if (index === -1) return;
    const [tab] = tabs.splice(index, 1);
    if (tab.attached && win && !win.isDestroyed()) {
      win.contentView.removeChildView(tab.view);
      tab.attached = false;
    }
    tab.view.webContents.close();
    if (tabs.length === 0) {
      activeId = null;
      createTab(startUrl);
      return;
    }
    if (activeId === id) selectTab(tabs[Math.max(0, index - 1)].id);
    else publish();
  }

  function navigate(input) {
    const tab = activeTab();
    const url = normalizeInput(input);
    if (!tab || !url) return;
    tab.url = url;
    tab.view.webContents.loadURL(url).catch(() => {});
    publish();
  }

  function command(name) {
    const tab = activeTab();
    if (!tab) return;
    const contents = tab.view.webContents;
    if (name === 'back') contents.navigationHistory.goBack();
    else if (name === 'forward') contents.navigationHistory.goForward();
    else if (name === 'reload') contents.reload();
    else if (name === 'stop') contents.stop();
    else if (name === 'home') contents.loadURL(startUrl).catch(() => {});
    publish();
  }

  win = new BrowserWindow({
    width: 1200,
    height: 820,
    minWidth: 760,
    minHeight: 540,
    title: config.appName,
    autoHideMenuBar: true,
    backgroundColor: '#ffffff',
    show: false,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      preload: preloadPath,
    },
  });
  win.on('resize', layout);
  win.once('ready-to-show', () => {
    painted = true;
    reveal();
  });
  win.on('closed', () => {
    win = null;
  });
  win.webContents.on('did-finish-load', () => {
    chromeLoaded = true;
    installDownloads(localSession);
    createTab(startUrl);
    reveal();
  });
  win.loadFile(chromePath);

  current = {
    snapshot,
    createTab,
    closeTab,
    selectTab,
    navigate,
    command,
    downloadAction,
    clearDownloads,
    setChromeHeight(height) {
      chromeHeight = Math.max(CHROME_HEIGHT, Math.round(Number(height) || CHROME_HEIGHT));
      layout();
    },
  };
}

ipcMain.handle('myapps-browser:state', () => (current ? current.snapshot() : null));
ipcMain.handle('myapps-browser:new-tab', (_event, url) => {
  if (current) current.createTab(url);
  return current ? current.snapshot() : null;
});
ipcMain.handle('myapps-browser:close-tab', (_event, id) => {
  if (current) current.closeTab(id);
  return current ? current.snapshot() : null;
});
ipcMain.handle('myapps-browser:select-tab', (_event, id) => {
  if (current) current.selectTab(id);
  return current ? current.snapshot() : null;
});
ipcMain.handle('myapps-browser:navigate', (_event, url) => {
  if (current) current.navigate(url);
  return current ? current.snapshot() : null;
});
ipcMain.handle('myapps-browser:command', (_event, name) => {
  if (current) current.command(name);
  return current ? current.snapshot() : null;
});
ipcMain.handle('myapps-browser:download', (_event, payload) => {
  if (current && payload) current.downloadAction(payload.id, payload.action);
  return current ? current.snapshot() : null;
});
ipcMain.handle('myapps-browser:clear-downloads', () => {
  if (current) current.clearDownloads();
  return current ? current.snapshot() : null;
});
ipcMain.handle('myapps-browser:chrome-height', (_event, height) => {
  if (current) current.setChromeHeight(height);
  return null;
});

module.exports = createBrowser;
`;

/** Preload: the only API the trusted chrome page can call. */
export const ELECTRON_BROWSER_PRELOAD_SCRIPT = String.raw`
const { contextBridge, ipcRenderer } = require('electron');

const invoke = (channel, payload) => ipcRenderer.invoke(channel, payload);

contextBridge.exposeInMainWorld('myappsBrowser', {
  onState: (callback) => {
    const listener = (_event, state) => callback(state);
    ipcRenderer.on('myapps-browser:state', listener);
    return () => ipcRenderer.removeListener('myapps-browser:state', listener);
  },
  snapshot: () => invoke('myapps-browser:state'),
  newTab: (url) => invoke('myapps-browser:new-tab', url || ''),
  closeTab: (id) => invoke('myapps-browser:close-tab', id),
  selectTab: (id) => invoke('myapps-browser:select-tab', id),
  navigate: (url) => invoke('myapps-browser:navigate', url),
  command: (name) => invoke('myapps-browser:command', name),
  download: (id, action) => invoke('myapps-browser:download', { id, action }),
  clearDownloads: () => invoke('myapps-browser:clear-downloads'),
  setChromeHeight: (height) => invoke('myapps-browser:chrome-height', height),
});
`;

/** The chrome the user sees: tab strip, navigation, address bar and downloads. */
export const ELECTRON_BROWSER_CHROME_HTML = String.raw`
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta
      http-equiv="Content-Security-Policy"
      content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline';"
    />
    <title>Browser</title>
    <style>
      :root {
        color-scheme: light dark;
        --chrome: #eef0f3;
        --edge: #d7dbe0;
        --ink: #1c1f24;
        --muted: #6b7280;
        --accent: #2f6fed;
        --field: #ffffff;
        --tab: #ffffff;
        --tab-idle: #e3e6ea;
        --ok: #1f8a4c;
        --bad: #b42318;
      }
      @media (prefers-color-scheme: dark) {
        :root {
          --chrome: #22252a;
          --edge: #34383f;
          --ink: #f2f4f7;
          --muted: #9aa3af;
          --accent: #6c9bff;
          --field: #17191d;
          --tab: #2f333a;
          --tab-idle: #262a30;
          --ok: #4ade80;
          --bad: #f87171;
        }
      }
      * { box-sizing: border-box; }
      html, body { margin: 0; height: 100%; overflow: hidden; }
      body {
        font: 13px/1.4 system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif;
        color: var(--ink);
        background: var(--chrome);
        user-select: none;
        cursor: default;
      }
      .chrome { display: flex; flex-direction: column; border-bottom: 1px solid var(--edge); }
      .tabs {
        display: flex;
        align-items: flex-end;
        gap: 2px;
        height: 40px;
        padding: 6px 8px 0;
        overflow-x: auto;
        scrollbar-width: none;
      }
      .tabs::-webkit-scrollbar { display: none; }
      .tab {
        display: flex;
        align-items: center;
        gap: 6px;
        flex: 0 1 220px;
        min-width: 96px;
        max-width: 220px;
        height: 34px;
        padding: 0 6px 0 12px;
        border: 1px solid transparent;
        border-bottom: none;
        border-radius: 10px 10px 0 0;
        background: var(--tab-idle);
        color: inherit;
        font: inherit;
        text-align: left;
        cursor: default;
      }
      .tab.active {
        background: var(--tab);
        border-color: var(--edge);
      }
      .tab-title { flex: 1 1 auto; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .tab-close {
        flex: 0 0 auto;
        width: 18px;
        height: 18px;
        border-radius: 50%;
        display: grid;
        place-items: center;
        font-size: 14px;
        line-height: 1;
        color: var(--muted);
      }
      .tab-close:hover { background: var(--edge); color: var(--ink); }
      .new-tab {
        flex: 0 0 auto;
        width: 28px;
        height: 28px;
        margin: 0 0 3px 4px;
        border: none;
        border-radius: 8px;
        background: transparent;
        color: var(--muted);
        font-size: 18px;
        line-height: 1;
        cursor: default;
      }
      .new-tab:hover { background: var(--tab-idle); color: var(--ink); }
      .toolbar { display: flex; align-items: center; gap: 4px; height: 44px; padding: 4px 8px; }
      .nav {
        flex: 0 0 auto;
        width: 32px;
        height: 32px;
        border: none;
        border-radius: 8px;
        background: transparent;
        color: var(--ink);
        font-size: 15px;
        line-height: 1;
        cursor: default;
      }
      .nav:hover:enabled { background: var(--edge); }
      .nav:disabled { color: var(--muted); opacity: 0.45; }
      .address-form { flex: 1 1 auto; min-width: 0; margin-left: 4px; }
      .address {
        width: 100%;
        height: 32px;
        padding: 0 12px;
        border: 1px solid var(--edge);
        border-radius: 8px;
        background: var(--field);
        color: var(--ink);
        font: inherit;
        outline: none;
        user-select: text;
        cursor: text;
      }
      .address:focus { border-color: var(--accent); box-shadow: 0 0 0 2px color-mix(in srgb, var(--accent) 22%, transparent); }
      .downloads-toggle {
        position: relative;
        flex: 0 0 auto;
        width: 32px;
        height: 32px;
        margin-left: 2px;
        border: none;
        border-radius: 8px;
        background: transparent;
        color: var(--ink);
        font-size: 15px;
        line-height: 1;
        cursor: default;
      }
      .downloads-toggle:hover, .downloads-toggle[aria-expanded='true'] { background: var(--edge); }
      .downloads-toggle.busy { color: var(--accent); }
      .downloads-badge {
        position: absolute;
        top: 1px;
        right: 0;
        min-width: 15px;
        height: 15px;
        padding: 0 4px;
        border-radius: 8px;
        background: var(--accent);
        color: #ffffff;
        font-size: 9.5px;
        font-weight: 700;
        line-height: 15px;
        text-align: center;
      }
      .downloads-badge[hidden] { display: none; }
      .downloads-panel {
        max-height: 168px;
        overflow-y: auto;
        border-top: 1px solid var(--edge);
        padding: 6px 8px 8px;
        background: var(--chrome);
      }
      .downloads-panel[hidden] { display: none; }
      .downloads-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 2px 4px 6px;
        font-size: 11px;
        font-weight: 700;
        letter-spacing: 0.04em;
        text-transform: uppercase;
        color: var(--muted);
      }
      .downloads-head button {
        border: none;
        background: transparent;
        color: var(--accent);
        font: inherit;
        font-size: 11px;
        cursor: default;
      }
      .download {
        display: grid;
        grid-template-columns: minmax(0, 1fr) auto;
        gap: 2px 10px;
        padding: 6px 4px;
        border-top: 1px solid color-mix(in srgb, var(--edge) 60%, transparent);
      }
      .download:first-of-type { border-top: none; }
      .download-name {
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        font-weight: 600;
      }
      .download-meta { grid-column: 1; font-size: 11px; color: var(--muted); }
      .download-progress { grid-column: 1 / -1; height: 3px; border-radius: 2px; background: var(--edge); overflow: hidden; }
      .download-progress span { display: block; height: 100%; width: 0; background: var(--accent); }
      .download-actions { grid-row: 1 / span 2; grid-column: 2; display: flex; gap: 4px; align-items: center; }
      .download-actions button {
        border: 1px solid var(--edge);
        border-radius: 6px;
        background: var(--field);
        color: var(--ink);
        font: inherit;
        font-size: 11px;
        padding: 3px 8px;
        cursor: default;
      }
      .download-actions button:hover { border-color: var(--accent); color: var(--accent); }
      .download[data-state='completed'] .download-meta { color: var(--ok); }
      .download[data-state='interrupted'] .download-meta,
      .download[data-state='cancelled'] .download-meta { color: var(--bad); }
      .empty { padding: 6px 4px; font-size: 11.5px; color: var(--muted); }
    </style>
  </head>
  <body>
    <header class="chrome">
      <div class="tabs" id="tabs" role="tablist" aria-label="Open tabs">
        <button type="button" class="new-tab" id="new-tab" title="New tab" aria-label="New tab">+</button>
      </div>
      <div class="toolbar">
        <button type="button" class="nav" id="back" title="Back" aria-label="Back">&larr;</button>
        <button type="button" class="nav" id="forward" title="Forward" aria-label="Forward">&rarr;</button>
        <button type="button" class="nav" id="reload" title="Reload" aria-label="Reload">&#8635;</button>
        <form class="address-form" id="address-form">
          <input
            class="address"
            id="address"
            type="text"
            spellcheck="false"
            autocomplete="off"
            placeholder="Search or enter address"
            aria-label="Search or enter address"
          />
        </form>
        <button
          type="button"
          class="downloads-toggle"
          id="downloads"
          title="Downloads"
          aria-label="Downloads"
          aria-expanded="false"
        >
          &#8681;
          <span class="downloads-badge" id="downloads-badge" hidden>0</span>
        </button>
      </div>
      <section class="downloads-panel" id="downloads-panel" aria-label="Downloads" hidden>
        <div class="downloads-head">
          <span>Downloads</span>
          <button type="button" id="downloads-clear">Clear finished</button>
        </div>
        <div id="downloads-list"></div>
      </section>
    </header>
    <script>
      const api = window.myappsBrowser;
      const CHROME_BASE = 84;
      const tabsEl = document.getElementById('tabs');
      const newTab = document.getElementById('new-tab');
      const address = document.getElementById('address');
      const back = document.getElementById('back');
      const forward = document.getElementById('forward');
      const reload = document.getElementById('reload');
      const downloadsButton = document.getElementById('downloads');
      const downloadsBadge = document.getElementById('downloads-badge');
      const downloadsPanel = document.getElementById('downloads-panel');
      const downloadsList = document.getElementById('downloads-list');
      let lastPanelHeight = -1;

      let state = { tabs: [], activeId: null, address: '', canGoBack: false, canGoForward: false, loading: false, downloads: [], activeDownloads: 0 };
      let panelOpen = false;
      let lastActiveDownloads = 0;

      // The page lives in a native view below the chrome, so the chrome tells
      // the main process how tall it is whenever the download list changes.
      function syncPanelHeight() {
        const height = panelOpen ? Math.round(downloadsPanel.getBoundingClientRect().height) + CHROME_BASE : CHROME_BASE;
        if (height === lastPanelHeight) return;
        lastPanelHeight = height;
        api.setChromeHeight(height);
      }

      function percent(item) {
        if (item.state === 'completed') return 100;
        if (!item.total) return 0;
        return Math.max(0, Math.min(100, Math.round((item.received / item.total) * 100)));
      }

      function sizeLabel(item) {
        const mb = (item.received || 0) / 1048576;
        if (item.state === 'completed') return 'Saved to Downloads';
        if (item.state === 'cancelled') return 'Cancelled';
        if (item.state === 'interrupted') return 'Download failed';
        if (item.state === 'paused') return 'Paused';
        return (item.total ? percent(item) + '% · ' : '') + mb.toFixed(mb < 10 ? 1 : 0) + ' MB';
      }

      function actionButton(label, action, id) {
        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = label;
        button.addEventListener('click', () => api.download(id, action));
        return button;
      }

      function renderDownloads() {
        const items = state.downloads || [];
        const active = state.activeDownloads || 0;
        downloadsBadge.hidden = active === 0;
        downloadsBadge.textContent = String(active);
        downloadsButton.classList.toggle('busy', active > 0);

        downloadsList.textContent = '';
        if (items.length === 0) {
          const empty = document.createElement('p');
          empty.className = 'empty';
          empty.textContent = 'Files you download open here and are saved to your Downloads folder.';
          downloadsList.appendChild(empty);
          syncPanelHeight();
          return;
        }

        items.forEach((item) => {
          const row = document.createElement('div');
          row.className = 'download';
          row.dataset.state = item.state;

          const name = document.createElement('span');
          name.className = 'download-name';
          name.textContent = item.name;
          name.title = item.name;
          row.appendChild(name);

          const meta = document.createElement('span');
          meta.className = 'download-meta';
          meta.textContent = sizeLabel(item);
          row.appendChild(meta);

          const progress = document.createElement('span');
          progress.className = 'download-progress';
          const bar = document.createElement('span');
          bar.style.width = percent(item) + '%';
          progress.appendChild(bar);
          row.appendChild(progress);

          const actions = document.createElement('span');
          actions.className = 'download-actions';
          if (item.state === 'progressing' || item.state === 'paused') {
            actions.appendChild(actionButton('Cancel', 'cancel', item.id));
          } else if (item.state === 'completed') {
            actions.appendChild(actionButton('Open', 'open', item.id));
            actions.appendChild(actionButton('Show in folder', 'reveal', item.id));
          }
          row.appendChild(actions);

          downloadsList.appendChild(row);
        });

        syncPanelHeight();
      }

      function setPanel(open) {
        panelOpen = typeof open === 'boolean' ? open : !panelOpen;
        downloadsPanel.hidden = !panelOpen;
        downloadsButton.setAttribute('aria-expanded', String(panelOpen));
        if (panelOpen) renderDownloads();
        syncPanelHeight();
      }

      function render(next) {
        if (next) state = next;
        const activeFirst = tabsEl.querySelectorAll('.tab');
        activeFirst.forEach((node) => node.remove());
        state.tabs.forEach((tab) => {
          const button = document.createElement('button');
          button.type = 'button';
          button.className = 'tab' + (tab.id === state.activeId ? ' active' : '');
          button.setAttribute('role', 'tab');
          button.setAttribute('aria-selected', String(tab.id === state.activeId));
          button.title = tab.title;

          const label = document.createElement('span');
          label.className = 'tab-title';
          label.textContent = tab.title;
          button.appendChild(label);

          const close = document.createElement('span');
          close.className = 'tab-close';
          close.textContent = '\u00d7';
          close.title = 'Close tab';
          close.addEventListener('click', (event) => {
            event.stopPropagation();
            api.closeTab(tab.id);
          });
          button.appendChild(close);

          button.addEventListener('click', () => api.selectTab(tab.id));
          tabsEl.insertBefore(button, newTab);
        });

        if (document.activeElement !== address) address.value = state.address;
        back.disabled = !state.canGoBack;
        forward.disabled = !state.canGoForward;
        reload.textContent = state.loading ? '\u00d7' : '\u21bb';
        reload.title = state.loading ? 'Stop loading' : 'Reload';
        reload.setAttribute('aria-label', reload.title);
        reload.dataset.action = state.loading ? 'stop' : 'reload';
        renderDownloads();

        // A download that starts while the panel is closed opens it, so the
        // user sees the progress instead of a file arriving without notice.
        const running = state.activeDownloads || 0;
        if (running > lastActiveDownloads && !panelOpen) setPanel(true);
        lastActiveDownloads = running;
      }

      newTab.addEventListener('click', () => api.newTab(''));
      back.addEventListener('click', () => api.command('back'));
      forward.addEventListener('click', () => api.command('forward'));
      reload.addEventListener('click', () => api.command(reload.dataset.action === 'stop' ? 'stop' : 'reload'));
      downloadsButton.addEventListener('click', () => setPanel());
      document.getElementById('downloads-clear').addEventListener('click', () => api.clearDownloads());
      document.getElementById('address-form').addEventListener('submit', (event) => {
        event.preventDefault();
        api.navigate(address.value);
      });
      address.addEventListener('focus', () => address.select());
      api.onState(render);
      api.snapshot().then(render);
    </script>
  </body>
</html>
`;
