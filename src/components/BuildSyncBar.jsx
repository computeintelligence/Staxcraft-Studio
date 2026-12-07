import { useCallback, useEffect, useRef, useState } from 'react';
import { AlertTriangle, Loader2, RefreshCw } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { isRunning, minutesSince } from '@/lib/buildSync';

const POLL_MS = 20000;
const RETRY_MS = 6000;
const MAX_RETRIES = 2;

/** Turns a transport failure into something a non-technical user can read. */
function friendlyMessage(err) {
  // The build client reports the HTTP status on the error itself; the older
  // response shape is kept for any call that still surfaces one.
  const status = err?.status || err?.response?.status;
  if (status === 401 || status === 403) return 'Please sign in again to refresh the status.';
  if (status === 404) return 'This build is no longer available.';
  if (status === 429) return 'Too many checks just now — retrying shortly.';
  if (status >= 500) return 'Couldn’t reach the build service just now — retrying automatically.';
  return 'Couldn’t refresh the status — retrying automatically.';
}

/**
 * Keeps a running build honest: re-checks it against GitHub every 20 seconds so a
 * lost report from the runner can never leave the page waiting forever.
 */
export default function BuildSyncBar({ build, onSynced }) {
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState('');
  const inFlight = useRef(false);
  const syncedRef = useRef(onSynced);
  const buildId = build?.id;

  useEffect(() => {
    syncedRef.current = onSynced;
  }, [onSynced]);

  const check = useCallback(
    async (attempt = 0) => {
      if (!buildId || inFlight.current) return;
      inFlight.current = true;
      setChecking(true);
      try {
        const response = await base44.functions.invoke('syncBuild', { build_id: buildId });
        const data = response?.data || {};
        setError(data.error || '');
        if (data.changed && data.build) syncedRef.current?.(data.build);
      } catch (err) {
        setError(friendlyMessage(err));
        // A single blip should not wait a full poll cycle to clear itself.
        if (attempt < MAX_RETRIES) setTimeout(() => check(attempt + 1), RETRY_MS);
      } finally {
        inFlight.current = false;
        setChecking(false);
      }
    },
    [buildId]
  );

  useEffect(() => {
    if (!isRunning(build)) return undefined;
    check();
    const timer = setInterval(() => check(), POLL_MS);
    return () => clearInterval(timer);
  }, [build?.status, build?.id, check]);

  if (!isRunning(build)) return null;

  const waiting = minutesSince(build.updated_date || build.created_date);

  return (
    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-muted/40 px-3 py-2">
      <p className="inline-flex min-w-0 items-center gap-1.5 text-[11.5px] font-semibold text-muted-foreground">
        {error ? (
          <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-warning" />
        ) : (
          <Loader2
            className={`h-3.5 w-3.5 shrink-0 text-primary ${checking ? 'animate-spin' : 'opacity-40'}`}
          />
        )}
        <span className="truncate">
          {error || `Waited ${waiting} min · status checks itself automatically`}
        </span>
      </p>
      <button
        type="button"
        onClick={() => check()}
        disabled={checking}
        className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-border bg-card px-2.5 py-1.5 text-[11.5px] font-bold transition hover:bg-muted disabled:opacity-60"
      >
        {checking ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <RefreshCw className="h-3.5 w-3.5" />}
        Check now
      </button>
    </div>
  );
}