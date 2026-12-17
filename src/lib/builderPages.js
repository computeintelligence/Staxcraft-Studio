/**
 * Multi-page builder projects.
 *
 * A project keeps its pages inside `project_json.builderPages`, each with the
 * compiled HTML/CSS captured when it was last open. The first page is the site
 * root (`/site/<slug>`); every other page answers at `/site/<slug>/<path>`.
 * Projects created before pages existed simply report one "Home" page built
 * from `compiled_html`, so nothing needs migrating.
 */
export const HOME_PAGE_ID = 'page-home';

export function pagesFromProject(project) {
  const stored = project?.project_json?.builderPages;
  if (Array.isArray(stored) && stored.length) {
    return stored.map((page, index) => ({
      id: String(page?.id || `page-${index + 1}`),
      name: String(page?.name || 'Page'),
      path: String(page?.path || ''),
      html: String(page?.html || ''),
      css: String(page?.css || ''),
    }));
  }
  return [
    {
      id: HOME_PAGE_ID,
      name: 'Home',
      path: '',
      html: project?.compiled_html || '',
      css: project?.compiled_css || '',
    },
  ];
}

/** The page the editor should open: the last one edited, else the root page. */
export function activePageFromProject(project, pages) {
  const stored = project?.project_json?.activePageId;
  return (pages || pagesFromProject(project)).find((page) => page.id === stored) || (pages || pagesFromProject(project))[0];
}

const segmentSlug = (value) =>
  String(value || '')
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 56);

/**
 * "Store" -> "store", "store/products" -> "store/products". Every segment is
 * cleaned on its own, so a page can live at a path of any depth.
 */
export function pagePath(value) {
  return String(value || '')
    .split('/')
    .map(segmentSlug)
    .filter(Boolean)
    .join('/');
}

/** A page address that no other page is using. */
export function uniquePagePath(pages, name, currentId) {
  const base = pagePath(name) || 'page';
  const taken = new Set(
    (pages || [])
      .filter((page) => page.id !== currentId && page.path)
      .map((page) => page.path.toLowerCase())
  );
  let path = base;
  let suffix = 2;
  while (taken.has(path)) {
    path = `${base}-${suffix}`;
    suffix += 1;
  }
  return path;
}

const escapeHtml = (value) =>
  String(value || '').replace(/[<>&"]/g, (character) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' })[character]);

/** The blank page a new page starts from: a heading the author can edit. */
export function emptyPageHtml(name) {
  return `<section style="padding: clamp(48px, 9vw, 96px) 24px; font-family: Inter, system-ui, sans-serif;">
  <h1 style="margin: 0; font-size: clamp(28px, 4vw, 44px); letter-spacing: -0.02em; color: #101020;">${escapeHtml(name)}</h1>
  <p style="margin: 12px 0 0; font-size: 16px; line-height: 1.6; color: #5b5b6b;">Drag a block onto this page to start building it.</p>
</section>`;
}

export function createPage(pages, name) {
  const label = String(name || '').trim() || `Page ${pages.length + 1}`;
  return {
    id: `page-${Date.now().toString(36)}`,
    name: label,
    path: uniquePagePath(pages, label),
    html: emptyPageHtml(label),
    css: '',
  };
}

/** Address shown for a page in the editor and the panel. */
export function pageAddress(slug, path) {
  return path ? `/site/${slug || '…'}/${path}` : `/site/${slug || '…'}`;
}
