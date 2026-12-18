/**
 * Link destinations in the builder.
 *
 * Authors think in page names ("visit"), but the published site needs a real
 * path ("/visit"). Anything that already looks like an address (http(s),
 * mailto, tel, an anchor or a protocol-relative URL) is left untouched.
 */
const ABSOLUTE = /^(?:[a-z][a-z0-9+.-]*:|\/\/|#)/i;
// A destination that runs code instead of opening an address is never stored.
const UNSAFE_SCHEME = /^(?:javascript|data|vbscript):/i;

export function normalizeHref(value) {
  const raw = String(value || '').trim();
  if (!raw) return '';
  if (ABSOLUTE.test(raw)) return UNSAFE_SCHEME.test(raw) ? '' : raw;
  // A query or an anchor stays attached to the path it belongs to.
  const [, rawPath = '', suffix = ''] = raw.match(/^([^?#]*)([?#].*)?$/) || [];
  const path = rawPath
    .replace(/^\/+/, '')
    .toLowerCase()
    .replace(/[^a-z0-9/-]+/g, '-')
    .replace(/\/{2,}/g, '/')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '')
    .replace(/\/+$/, '');
  return path ? `/${path}${suffix}` : '';
}

/**
 * "#contact", "/contact" and "contact" all open the page whose address is
 * "contact". Returns '' when no page matches, so anchors and paths keep working.
 */
export function pageHrefFor(value, pages) {
  const key = String(value || '')
    .trim()
    .replace(/^#/, '')
    .replace(/^\/+|\/+$/g, '')
    .toLowerCase();
  if (!key) return '';
  const match = (pages || []).find((page) => String(page.path || '').toLowerCase() === key);
  return match ? `/${match.path}` : '';
}
