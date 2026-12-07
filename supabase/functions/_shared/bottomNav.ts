import { scriptFile } from './workflowScripts.ts';
import { NAV_ICON_KEYS } from './navItems.ts';

/**
 * Bottom navigation for a compiled app. The tabs configured on the app are
 * drawn over every page the app shows, and each tab opens the page it was
 * given. The runtime is appended to the in-app browser script, so the native
 * wrapper injects it into a bundled site and a wrapped remote website alike.
 */
export const BOTTOM_NAV_RUNTIME = String.raw`
(function () {
  if (window.__myappsBottomNav) return;
  window.__myappsBottomNav = true;

  var MAX_TABS = 5;
  var BAR_ID = 'myapps-bottom-nav';

  // Simple stroke icons, so a tab never depends on the wrapped site's icon font.
  var ICONS = {
    home: '<path d="M3 11.5 12 4l9 7.5"/><path d="M5.5 10v10h13V10"/>',
    search: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>',
    cart: '<path d="M3 4h2.5l2.5 11h10.5l2-8H7"/><circle cx="9.5" cy="19" r="1.4"/><circle cx="17.5" cy="19" r="1.4"/>',
    user: '<circle cx="12" cy="8" r="3.8"/><path d="M4.5 20c1.6-3.6 4.2-5.4 7.5-5.4S18 16.4 19.5 20"/>',
    grid: '<rect x="4" y="4" width="6.5" height="6.5" rx="1.4"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.4"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.4"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.4"/>',
    heart: '<path d="M12 20s-7.5-4.6-7.5-9.4A4.1 4.1 0 0 1 12 7.4a4.1 4.1 0 0 1 7.5 3.2C19.5 15.4 12 20 12 20Z"/>',
    globe: '<circle cx="12" cy="12" r="8"/><path d="M4 12h16"/><path d="M12 4c2.4 2.4 3.6 5 3.6 8s-1.2 5.6-3.6 8c-2.4-2.4-3.6-5-3.6-8S9.6 6.4 12 4Z"/>',
    calendar: '<rect x="4" y="6" width="16" height="14" rx="2"/><path d="M4 10h16M8 4v4M16 4v4"/>',
    bell: '<path d="M6 16.5V11a6 6 0 1 1 12 0v5.5l1.5 2H4.5l1.5-2Z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>',
    star: '<path d="m12 4 2.5 5.3 5.5.8-4 3.9 1 5.6-5-2.9-5 2.9 1-5.6-4-3.9 5.5-.8L12 4Z"/>',
    phone: '<path d="M6 4h3l1.5 4-2 1.5a11 11 0 0 0 6 6l1.5-2 4 1.5v3a2 2 0 0 1-2.2 2A16 16 0 0 1 4 6.2 2 2 0 0 1 6 4Z"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>'
  };

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /** Only tabs with a label are drawn, in the order they were configured. */
  function tabs() {
    var items = Array.isArray(window.__myappsNavItems) ? window.__myappsNavItems : [];
    return items
      .filter(function (item) { return item && String(item.label || '').trim(); })
      .slice(0, MAX_TABS)
      .map(function (item) {
        return {
          label: String(item.label).trim().slice(0, 24),
          url: String(item.url || '').trim(),
          icon: String(item.icon || 'globe')
        };
      });
  }

  function absolute(url) {
    try {
      return new URL(url || '/', window.location.origin).href;
    } catch (error) {
      return window.location.origin + '/';
    }
  }

  function pathOf(url) {
    var raw = String(url || '').trim();
    // A hash route (#/shop) is matched against the address itself.
    if (raw.charAt(0) === '#') return raw;
    try {
      return new URL(raw || '/', window.location.origin).pathname.replace(/\/+$/, '') || '/';
    } catch (error) {
      return '/';
    }
  }

  /** The deepest configured path the current page sits under wins. */
  function activeTab(list) {
    var here = window.location.pathname.replace(/\/+$/, '') || '/';
    var hash = window.location.hash || '';
    var best = -1;
    var bestLength = -1;
    for (var i = 0; i < list.length; i++) {
      var target = pathOf(list[i].url);
      if (target.charAt(0) === '#') {
        if (hash === target && target.length > bestLength) {
          bestLength = target.length;
          best = i;
        }
        continue;
      }
      if (target === '/') continue;
      if (here === target || here.indexOf(target + '/') === 0) {
        if (target.length > bestLength) {
          bestLength = target.length;
          best = i;
        }
      }
    }
    if (best >= 0) return best;
    for (var j = 0; j < list.length; j++) if (pathOf(list[j].url) === '/') return j;
    return list.length ? 0 : -1;
  }

  function barStyle() {
    return [
      'position:fixed',
      'left:0',
      'right:0',
      'bottom:0',
      'z-index:2147483000',
      'display:flex',
      'align-items:stretch',
      'background:#ffffff',
      'border-top:1px solid rgba(15,23,42,0.12)',
      'box-shadow:0 -6px 18px -12px rgba(15,23,42,0.45)',
      'padding:6px 4px calc(6px + env(safe-area-inset-bottom,0px))',
      'font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif'
    ].join(';');
  }

  function tabStyle(color) {
    return [
      'flex:1 1 0',
      'min-width:0',
      'display:flex',
      'flex-direction:column',
      'align-items:center',
      'gap:2px',
      'padding:4px 2px',
      'text-decoration:none',
      'background:none',
      'border:0',
      'cursor:pointer',
      '-webkit-tap-highlight-color:transparent',
      'color:' + color
    ].join(';');
  }

  function render() {
    var list = tabs();
    var existing = document.getElementById(BAR_ID);
    if (!list.length) {
      if (existing) existing.parentNode.removeChild(existing);
      return;
    }
    var theme = String(window.__myappsNavTheme || '#4F46E5');
    var active = activeTab(list);
    var bar = existing;
    if (!bar) {
      bar = document.createElement('nav');
      bar.id = BAR_ID;
      bar.setAttribute('aria-label', 'App navigation');
      bar.style.cssText = barStyle();
      (document.body || document.documentElement).appendChild(bar);
    }
    var markup = '';
    for (var i = 0; i < list.length; i++) {
      var item = list[i];
      var color = i === active ? theme : '#8A93A3';
      markup +=
        '<a href="' + escapeHtml(absolute(item.url)) + '" data-myapps-tab="' + i + '" style="' + tabStyle(color) + '">' +
        '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="' + escapeHtml(color) + '" ' +
        'stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
        (ICONS[item.icon] || ICONS.globe) +
        '</svg>' +
        '<span style="font-size:10.5px;font-weight:600;line-height:1.1;max-width:100%;overflow:hidden;' +
        'text-overflow:ellipsis;white-space:nowrap">' + escapeHtml(item.label) + '</span>' +
        '</a>';
    }
    bar.innerHTML = markup;
    // Keep the site's own content clear of the bar.
    var height = bar.getBoundingClientRect ? bar.getBoundingClientRect().height : 0;
    if (document.body) document.body.style.paddingBottom = Math.round(height || 56) + 'px';
  }

  // A single-page site changes the address without a page load, so the active
  // tab is refreshed whenever history changes.
  ['pushState', 'replaceState'].forEach(function (name) {
    var original = window.history && window.history[name];
    if (typeof original !== 'function') return;
    window.history[name] = function () {
      var result = original.apply(this, arguments);
      window.setTimeout(render, 0);
      return result;
    };
  });
  window.addEventListener('popstate', render);
  window.addEventListener('pageshow', render);
  window.addEventListener('hashchange', render);

  // A site that re-renders its whole page takes the bar with it, so the bar is
  // drawn again as soon as it goes missing.
  if (window.MutationObserver && document.body) {
    new window.MutationObserver(function () {
      if (!document.getElementById(BAR_ID) && tabs().length) render();
    }).observe(document.body, { childList: true });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', render);
  } else {
    render();
  }
})();
`;

/**
 * Writes the configured tabs as the data the runtime draws. The same route rule
 * as the build functions applies, so a tab only ever opens a page in the app.
 */
const NAV_CONFIG_SCRIPT = [
  'const fs=require("fs");',
  'const c=(JSON.parse(process.env.PAYLOAD||"{}").app_config||{});',
  `const ICONS=${JSON.stringify(NAV_ICON_KEYS)};`,
  'const route=(v)=>{const r=String(v==null?"":v).trim();if(!r)return "/";if(r.charAt(0)==="#")return r;try{const u=new URL(r,"https://app.local");const p=u.pathname.replace(/\\/{2,}/g,"/")||"/";return (p.charAt(0)==="/"?p:"/"+p)+u.hash;}catch(e){return "/";}};',
  'const tabs=(Array.isArray(c.nav_items)?c.nav_items:[]).map(i=>({label:String(i&&i.label||"").trim().slice(0,24),url:route(i&&i.url),icon:ICONS.indexOf(i&&i.icon)>=0?i.icon:"globe"})).filter(i=>i.label).slice(0,5);',
  'if(!tabs.length)process.exit(0);',
  'fs.writeFileSync("/tmp/myapps-nav-config.js","window.__myappsNavItems = "+JSON.stringify(tabs)+";\\nwindow.__myappsNavTheme = "+JSON.stringify(String(c.theme_color||"#4F46E5"))+";\\n")',
].join('');

/** Name of the step that draws the configured bottom tabs in a build. */
export const BOTTOM_NAV_STEP_NAME = 'Add the bottom navigation tabs';

/** Writes the configured tabs next to the link runtime the wrapper injects. */
export const BOTTOM_NAV_STEP = [
  `      - name: ${BOTTOM_NAV_STEP_NAME}`,
  '        shell: bash',
  '        env:',
  '          PAYLOAD: ${{ toJson(github.event.client_payload) }}',
  '        run: |',
  ...[
    'set -euo pipefail',
    "PLATFORM=$(node -p 'JSON.parse(process.env.PAYLOAD||\"{}\").platform||\"android\"')",
    'if [ "$PLATFORM" = "ios" ]; then TARGET=ios; else TARGET=android; fi',
    'rm -f /tmp/myapps-nav-config.js',
    `node -e '${NAV_CONFIG_SCRIPT}'`,
    'if [ ! -s /tmp/myapps-nav-config.js ]; then echo "No bottom tabs configured for this build."; exit 0; fi',
    scriptFile('/tmp/myapps-nav-runtime.js', BOTTOM_NAV_RUNTIME),
    'mkdir -p wrapper/www',
    'if [ -f wrapper/www/myapps-browser.js ]; then cat /tmp/myapps-nav-config.js /tmp/myapps-nav-runtime.js >> wrapper/www/myapps-browser.js; else cat /tmp/myapps-nav-config.js /tmp/myapps-nav-runtime.js > wrapper/www/myapps-browser.js; fi',
    '(cd wrapper && npx cap copy "$TARGET")',
    'echo "The app shows the configured bottom tabs."',
  ]
    .join('\n')
    .split('\n')
    .map((line) => `          ${line}`),
].join('\n');

export function bottomNavStepPresent(text: string) {
  return String(text).includes(BOTTOM_NAV_STEP_NAME);
}
