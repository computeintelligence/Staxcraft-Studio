import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || import.meta.env.VITE_SUPABASE_ANON_KEY;

// Email/password sessions are kept in localStorage so every request carries the
// signed-in user's JWT and the owner-only RLS policies apply.
export const supabase = createClient(url, key, {
  auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
});

let refreshing = null;

/**
 * One shared token refresh for calls a function refused with 401. A tab left
 * open (or a session replaced on another device) can still show the account as
 * signed in while the access token in hand is no longer accepted, so the build
 * functions answer "please sign in" to a user who is signed in. Resolves true
 * only when a usable session came back, so the caller can repeat its request.
 */
export function refreshSessionOnce() {
  if (!refreshing) {
    refreshing = supabase.auth
      .refreshSession()
      .then(({ data, error }) => Boolean(!error && data.session))
      .catch(() => false)
      .finally(() => {
        refreshing = null;
      });
  }
  return refreshing;
}

/** True when a function refused the call because it received no valid session. */
export function isUnauthorized(error) {
  return Number(error?.context?.status || error?.status || 0) === 401;
}
