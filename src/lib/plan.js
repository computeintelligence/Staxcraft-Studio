/** Every account starts on Free; a paid plan is recorded on the account (app metadata). */
export const FREE_PLAN = 'free';

/** The Free plan carries the "Built with staxcraft studio" badge. */
export function isFreePlan(user) {
  const plan = String(user?.plan || '').trim().toLowerCase();
  return !plan || plan === FREE_PLAN;
}
