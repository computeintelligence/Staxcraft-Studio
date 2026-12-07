import { NAV_ICON_KEYS } from '@/lib/navIcons';

/** Mirrors the build pipeline's rule: a tab opens a page inside the app. */
export const MAX_NAV_TABS = 5;

/** `/shop`, `shop`, `#/shop` and `https://site.co.za/shop` all become `/shop`. */
export function navRoute(value) {
  const raw = String(value ?? '').trim();
  if (!raw) return '/';
  if (raw.charAt(0) === '#') return raw;
  try {
    const url = new URL(raw, 'https://app.local');
    const path = url.pathname.replace(/\/{2,}/g, '/') || '/';
    return `${path.charAt(0) === '/' ? path : `/${path}`}${url.hash}`;
  } catch {
    return '/';
  }
}

/** The reason a typed destination cannot become a tab, or '' when it can. */
export function navRouteProblem(value) {
  const raw = String(value ?? '').trim();
  if (!raw) return '';
  if (raw.charAt(0) === '/' || raw.charAt(0) === '#') return '';
  if (/^https:\/\/\S+$/i.test(raw)) return '';
  return 'Use an in-app route such as /shop.';
}

export function normalizeNavItems(items) {
  if (!Array.isArray(items)) return [];
  return items
    .map((item) => ({
      label: String(item?.label || '').trim().slice(0, 24),
      url: navRoute(item?.url),
      icon: NAV_ICON_KEYS.includes(item?.icon) ? item.icon : 'globe',
    }))
    .filter((item) => item.label)
    .slice(0, MAX_NAV_TABS);
}
