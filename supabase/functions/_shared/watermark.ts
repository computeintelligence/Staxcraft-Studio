/** Attribution every Free-plan build carries. */
export const WATERMARK_TEXT = 'Built with staxcraft studio';

/** The plan every account starts on; a paid plan is recorded on the account. */
export const FREE_PLAN = 'free';

/**
 * The studio's own account runs the lifetime Pro plan. The app grants it by
 * email (`isOwnerAccount` in `src/lib/access.js`), so the pipeline uses the
 * same rule rather than a profile row, which carries no plan column.
 */
export const OWNER_EMAIL = 'computeintelligence.office@gmail.com';

const emailOf = (value: unknown) => String(value || '').trim().toLowerCase();

/** The Free plan keeps the badge, a paid plan removes it. */
export function watermarkForPlan(plan: unknown) {
  const value = String(plan || '').trim().toLowerCase();
  return !value || value === FREE_PLAN;
}

/**
 * Resolved from the caller's own account on the server, never from the request
 * body, so a build cannot ask for the badge to be dropped. The paid plan lives
 * in the account's app metadata, which only the studio can write: a profile row
 * is editable by its owner, so a plan kept there could be granted to oneself.
 */
export function watermarkForUser(user: any) {
  if (!user) return true;
  if (emailOf(user.email) === OWNER_EMAIL) return false;
  return watermarkForPlan(user?.app_metadata?.plan);
}

/**
 * Painted inside every compiled app (phone, TV and desktop), so it only uses
 * browser APIs: one fixed badge that never scrolls away and never takes a tap.
 */
export const WATERMARK_SCRIPT = String.raw`
(function () {
  if (window.__myappsWatermark) return;
  window.__myappsWatermark = true;

  function paint() {
    if (document.getElementById('myapps-watermark')) return;
    var badge = document.createElement('div');
    badge.id = 'myapps-watermark';
    badge.setAttribute('role', 'note');
    badge.textContent = 'Built with staxcraft studio';
    badge.style.cssText = 'position:fixed;left:50%;bottom:16px;transform:translateX(-50%);' +
      'z-index:2147483647;pointer-events:none;padding:5px 11px;border-radius:999px;' +
      'background:rgba(15,17,24,0.78);color:#fff;font:600 11px/1.2 -apple-system,BlinkMacSystemFont,' +
      '"Segoe UI",Roboto,Helvetica,Arial,sans-serif;letter-spacing:0.01em;white-space:nowrap;' +
      'box-shadow:0 6px 18px rgba(15,17,24,0.28);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);';
    (document.body || document.documentElement).appendChild(badge);
  }

  if (document.body) paint();
  else document.addEventListener('DOMContentLoaded', paint);
})();
`;
