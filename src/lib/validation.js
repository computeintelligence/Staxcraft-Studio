import { targetsFor } from '@/lib/appTargets';
import { normalizePermissions } from '@/lib/appPermissions';
import { normalizeNavItems, navRouteProblem } from '@/lib/navItems';

export const WEBSITE_URL_RE = /^https?:\/\/(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}(?::\d{2,5})?(?:[/?#]\S*)?$/i;
export const PACKAGE_RE = /^[a-z][a-z0-9]*(\.[a-z][a-z0-9_]*)+$/;

export function slugify(value) {
  return String(value || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '')
    .slice(0, 24);
}

export function suggestPackage(appName) {
  return `com.myapps.${slugify(appName) || 'myapp'}`;
}

export function normalizeUrl(value) {
  const raw = String(value || '').trim();
  if (!raw) return '';
  if (/^https?:\/\//i.test(raw)) return raw;
  if (/^[a-z0-9-]+(\.[a-z0-9-]+)+/i.test(raw)) return `https://${raw}`;
  return '';
}

export function domainOf(value) {
  const normalized = normalizeUrl(value);
  if (!normalized) return '';
  try {
    return new URL(normalized).hostname.replace(/^www\./, '');
  } catch {
    return normalized;
  }
}

export function validateApp(form) {
  const errors = {};
  const isDesktop = form.app_type === 'desktop';

  if (!['mobile', 'desktop', 'tv'].includes(form.app_type)) {
    errors.app_type = 'Choose a mobile, desktop or dedicated Android TV converter.';
  }
  if (!form.app_name || form.app_name.trim().length < 2) {
    errors.app_name = 'Give your app a name of at least 2 characters.';
  }
  if (!WEBSITE_URL_RE.test(String(form.website_url || '').trim())) {
    errors.website_url = 'Enter a full address, e.g. https://yourwebsite.co.za';
  }
  if (!isDesktop && !PACKAGE_RE.test(String(form.package_name || '').trim())) {
    errors.package_name = 'Use a reverse-domain id such as com.company.app.';
  }
  if (!isDesktop && !/^#[0-9a-f]{6}$/i.test(String(form.theme_color || ''))) {
    errors.theme_color = 'Choose a valid hex colour.';
  }

  const allowed = targetsFor(form.app_type).map((target) => target.key);
  const chosen = Array.isArray(form.platforms) ? form.platforms.filter((key) => allowed.includes(key)) : [];
  if (chosen.length === 0) {
    errors.platforms = isDesktop ? 'Choose Windows, macOS or both.' : 'Select at least one platform.';
  } else if (chosen.length !== form.platforms.length) {
    errors.platforms = 'Android TV must be built separately. Choose the app type again to reset its platforms.';
  }

  // A bottom tab opens a page inside the app, so its destination has to be a route.
  const badTab = isDesktop ? null : (form.nav_items || []).find((item) => item.label?.trim() && navRouteProblem(item.url));
  if (badTab) errors.nav_items = navRouteProblem(badTab.url);

  return errors;
}

export function buildPayload(form) {
  return {
    app_name: form.app_name.trim(),
    website_url: String(form.website_url).trim(),
    package_name: form.package_name.trim().toLowerCase(),
    theme_color: form.theme_color,
    logo_url: form.logo_url || '',
    splash_screen_url: form.splash_screen_url || '',
    desktop_splash_screen_url: form.desktop_splash_screen_url || '',
    tv_splash_screen_url: form.tv_splash_screen_url || '',
    platforms: form.platforms,
    permissions: normalizePermissions(form.permissions),
    nav_items: form.app_type === 'tv' ? [] : normalizeNavItems(form.nav_items),
  };
}