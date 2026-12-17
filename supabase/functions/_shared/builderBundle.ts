import { createZip } from './zipWriter.ts';

function escapeHtml(value: unknown) {
  return String(value || '').replace(/[<>&"]/g, (character) => {
    return { '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' }[character] || character;
  });
}

/**
 * Opens a page of the bundle from its address. Every page the project has is
 * shipped in the document, so an in-app link such as /admin or /store/products
 * keeps working offline instead of landing on a missing file.
 */
const PAGES_ROUTER = String.raw`
(function () {
  var pages = Array.isArray(window.__MYAPPS_PAGES__) ? window.__MYAPPS_PAGES__ : [];
  var host = document.getElementById('myapps-page');
  var style = document.getElementById('myapps-page-css');
  if (!host || !style || !pages.length) return;
  var home = { html: host.innerHTML, css: style.textContent };
  function clean(path) {
    var value = String(path || '/').replace(/\/+$/, '');
    return value || '/';
  }
  /** "/Store/", "#store" and "store" all name the page at "store". */
  function key(value) {
    return String(value || '').replace(/^#/, '').replace(/^\/+|\/+$/g, '').toLowerCase();
  }
  function pageAt(path) {
    var wanted = key(path);
    if (!wanted) return null;
    for (var index = 0; index < pages.length; index++) {
      if (key(pages[index].path) === wanted) return pages[index];
    }
    return null;
  }
  function show(page) {
    host.innerHTML = page ? page.html : home.html;
    style.textContent = page && page.css ? page.css : home.css;
  }
  function go(path, search, hash) {
    window.history.pushState({}, '', path + (search || '') + (hash || ''));
    render();
    window.scrollTo(0, 0);
  }
  function render() {
    var pathname = window.location.pathname;
    try { pathname = decodeURIComponent(pathname); } catch (error) {}
    show(pageAt(pathname));
  }
  document.addEventListener('click', function (event) {
    var node = event.target;
    while (node && node.nodeType === 1 && node.tagName !== 'A') node = node.parentNode;
    if (!node || node.nodeType !== 1) return;
    if (node.target && node.target !== '_self') return;
    var href = node.getAttribute('href') || '';
    if (!href || href.slice(0, 2) === '//') return;
    // "#services" opens the page at /services, exactly like the published site.
    // An anchor with no page behind it still scrolls the page it is on.
    if (href.charAt(0) === '#') {
      var anchored = pageAt(href);
      if (!anchored) return;
      event.preventDefault();
      go('/' + String(anchored.path || '').replace(/^\/+/, ''));
      return;
    }
    if (/^[a-z][a-z0-9+.-]*:/i.test(href)) return;
    var url;
    try { url = new URL(href, window.location.origin); } catch (error) { return; }
    var page = pageAt(url.pathname);
    if (!page && clean(url.pathname) !== '/') return;
    event.preventDefault();
    go(url.pathname, url.search, url.hash);
  }, true);
  window.addEventListener('popstate', render);
  render();
})();
`;

/**
 * Every page of the project, root first. A project created before pages existed
 * reports one page built from `compiled_html`.
 */
export function projectPages(project: Record<string, any>) {
  const stored = Array.isArray(project?.project_json?.builderPages) ? project.project_json.builderPages : [];
  const pages = stored.map((page: Record<string, any>, index: number) => ({
    name: String(page?.name || `Page ${index + 1}`),
    path: String(page?.path || '').replace(/^\/+|\/+$/g, ''),
    html: String(page?.html || ''),
    css: String(page?.css || ''),
  }));
  if (!pages.length) {
    return [{ name: 'Home', path: '', html: String(project?.compiled_html || ''), css: String(project?.compiled_css || '') }];
  }
  // The first page answers at the site root, so it never carries a path; the
  // other pages keep theirs so links such as /admin open them offline.
  const [home, ...others] = pages;
  return [{ ...home, path: '' }, ...others.filter((page: Record<string, any>) => page.path && page.html.trim())];
}

/** The document a compiled app opens, with its CSS and its other pages in it. */
export function bundleHtml(project: Record<string, any>) {
  const [home, ...others] = projectPages(project);
  const head = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${escapeHtml(project.app_name || 'App')}</title>`;
  if (!others.length) {
    return `${head}
<link rel="stylesheet" href="styles.css" />
</head>
<body>
${home.html || ''}
</body>
</html>`;
  }
  const routes = others
    .filter((page: Record<string, any>) => page.path)
    .map((page: Record<string, any>) => ({ path: page.path, name: page.name, html: page.html, css: page.css }));
  return `${head}
<style id="myapps-page-css">${home.css || ''}</style>
</head>
<body>
<div id="myapps-page">
${home.html || ''}
</div>
<script>window.__MYAPPS_PAGES__=${JSON.stringify(routes).replace(/</g, '\\u003c')};</script>
<script>${PAGES_ROUTER}</script>
</body>
</html>`;
}

/**
 * Offline bundle mode: the static HTML/CSS the runner ships inside the binary.
 */
export function buildOfflineZip(project: Record<string, any>): Uint8Array {
  return createZip([
    { name: 'index.html', data: bundleHtml(project) },
    { name: 'styles.css', data: project.compiled_css || '' },
  ]);
}
