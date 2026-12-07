/**
 * Bottom navigation tabs: a label, an icon and the page inside the app each one
 * opens. A tab always points at a route of the app itself, so a pasted link is
 * reduced to its path before it reaches the compiled app.
 */

export const MAX_NAV_TABS = 5;

/** The icons the app can draw for a tab; anything else falls back to a globe. */
export const NAV_ICON_KEYS = [
  'home',
  'search',
  'cart',
  'user',
  'grid',
  'heart',
  'globe',
  'calendar',
  'bell',
  'star',
  'phone',
  'menu',
];

/** `/shop`, `shop`, `#/shop` and `https://site.co.za/shop` all become `/shop`. */
export function navRoute(value: unknown): string {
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

/** Keeps only tabs that can be drawn, in the order they were configured. */
export function normalizeNavItems(value: unknown): { label: string; url: string; icon: string }[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((item) => {
      const entry = (item || {}) as Record<string, unknown>;
      const icon = String(entry.icon ?? '');
      return {
        label: String(entry.label ?? '').trim().slice(0, 24),
        url: navRoute(entry.url),
        icon: NAV_ICON_KEYS.includes(icon) ? icon : 'globe',
      };
    })
    .filter((item) => item.label)
    .slice(0, MAX_NAV_TABS);
}
