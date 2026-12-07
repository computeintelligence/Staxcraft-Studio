/**
 * Who may use the studio's own builders. The AI builder and the web (app)
 * builder are private to the owner account for now; everyone else gets the
 * converters (website → app, desktop, codebase).
 */
export const BUILDER_OWNER_EMAIL = 'computeintelligence.office@gmail.com';

const emailOf = (user) => String(user?.email || '').trim().toLowerCase();

/** The owner account runs the studio: admin controls and a lifetime Pro plan. */
export function isOwnerAccount(user) {
  return emailOf(user) === BUILDER_OWNER_EMAIL;
}

/** Routes that belong to the private builders. */
export const BUILDER_ROUTES = ['/ai', '/builder'];

export function canUseBuilders(user) {
  return isOwnerAccount(user);
}
