import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, ExternalLink, Loader2, RefreshCw, ShieldAlert, ShieldCheck } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import githubInvoke from '@/lib/githubRepos';
import GithubConnectCard from '@/components/codebase/GithubConnectCard';
import IconTile from '@/components/IconTile';
import MiniStatCard from '@/components/dashboard/MiniStatCard';
import AlertTable from '@/components/security/AlertTable';
import ScanStateGuide from '@/components/security/ScanStateGuide';
import { TOKEN_STATES } from '@/components/security/scanGuidance';
import { cn } from '@/lib/utils';

const SELECT_CLASS =
  'mt-1.5 w-full rounded-xl border border-input bg-background px-3 py-2.5 text-[13px] font-medium outline-none focus:ring-2 focus:ring-ring/40 disabled:opacity-60';

/** Read-only view of the connected repository's code scanning alerts. */
export default function Security() {
  const [account, setAccount] = useState(null);
  const [checking, setChecking] = useState(true);
  const [repos, setRepos] = useState([]);
  const [repo, setRepo] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let alive = true;
    githubInvoke('status')
      .then(async (data) => {
        if (!alive || !data.connected) return;
        setAccount(data);
        const listed = await githubInvoke('repos').catch(() => ({ repos: [] }));
        if (alive) setRepos(listed.repos || []);
      })
      .catch((thrown) => {
        if (alive) setError(thrown.message);
      })
      .finally(() => {
        if (alive) setChecking(false);
      });
    return () => {
      alive = false;
    };
  }, []);

  const load = useCallback(async (target) => {
    if (!target) return;
    setLoading(true);
    setError('');
    try {
      const response = await base44.functions.invoke('codeScanningAlerts', { repo: target });
      const data = response?.data || {};
      setResult(data);
      if (data.error) setError(data.error);
    } catch (thrown) {
      setResult(null);
      setError(thrown.message || 'Code scanning alerts could not be read.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (repo) load(repo);
  }, [repo, load]);

  /** A fresh token is the fix for a refused scan read, so read the alerts again right away. */
  const handleReconnected = useCallback(
    (data) => {
      setAccount(data);
      setResult(null);
      if (repo) load(repo);
    },
    [repo, load]
  );

  if (checking) {
    return (
      <div className="flex min-h-[240px] items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
      </div>
    );
  }

  if (!account) {
    return (
      <div className="fade-up space-y-5">
        <header>
          <h1 className="page-title text-[26px] text-ink sm:text-[32px]">Security</h1>
          <p className="mt-1 text-[12.5px] text-ink-2">
            Code scanning findings for a repository you build from, read straight from GitHub.
          </p>
        </header>
        <div className="max-w-md">
          <GithubConnectCard onConnected={(data) => setAccount(data)} />
        </div>
        <p className="text-[11.5px] leading-relaxed text-ink-3">
          You can also connect it while compiling a codebase.{' '}
          <Link to="/codebase" className="font-semibold text-primary">Open the compiler</Link>
        </p>
        <p className="max-w-md text-[11.5px] leading-relaxed text-ink-3">
          Reading code scanning alerts also needs the <span className="font-semibold">security_events</span> scope on a
          classic token, or <span className="font-semibold">Code scanning alerts: read</span> on a fine-grained token.
        </p>
      </div>
    );
  }

  const counts = result?.counts || {};
  const alerts = result?.alerts || [];
  const githubUrl = repo ? `https://github.com/${repo}/security/code-scanning` : '';
  const scanState = result?.state || 'failed';
  const needsToken = TOKEN_STATES.has(scanState);

  return (
    <div className="fade-up space-y-5">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="page-title text-[26px] text-ink sm:text-[32px]">Security</h1>
          <p className="mt-1 text-[12.5px] text-ink-2">
            Open code scanning alerts for @{account.login}, read from GitHub. Open a finding to see what it means and
            how to fix it. Nothing here changes the repository.
          </p>
        </div>
        <button
          type="button"
          onClick={() => load(repo)}
          disabled={!repo || loading}
          className="inline-flex items-center gap-1.5 rounded-full border border-line bg-glass-2 px-3.5 py-2 text-[11.5px] font-semibold text-ink-2 transition-colors hover:text-ink disabled:opacity-60"
        >
          <RefreshCw className={cn('h-3.5 w-3.5', loading && 'animate-spin')} strokeWidth={2} />
          Refresh
        </button>
      </header>

      <div className="max-w-md">
        <label htmlFor="security-repo" className="text-[11px] font-bold uppercase tracking-[0.12em] text-ink-3">
          Repository
        </label>
        <select
          id="security-repo"
          value={repo}
          onChange={(event) => setRepo(event.target.value)}
          className={SELECT_CLASS}
        >
          <option value="">{repos.length ? 'Choose a repository' : 'No repositories found'}</option>
          {repos.map((entry) => (
            <option key={entry.full_name} value={entry.full_name}>
              {entry.full_name}
            </option>
          ))}
        </select>
      </div>

      {!repo ? (
        <div className="rounded-2xl border border-dashed border-line bg-card px-6 py-14 text-center">
          <IconTile size="lg" className="mx-auto">
            <ShieldAlert />
          </IconTile>
          <h2 className="mt-3 text-[15px] font-semibold text-ink">Choose a repository</h2>
          <p className="mx-auto mt-1 max-w-sm text-[12.5px] leading-relaxed text-ink-2">
            Pick a repository to see the code scanning alerts GitHub holds for it.
          </p>
        </div>
      ) : loading ? (
        <div className="flex min-h-[200px] items-center justify-center rounded-2xl border border-line bg-card">
          <Loader2 className="h-6 w-6 animate-spin text-primary" />
        </div>
      ) : error ? (
        <div className="space-y-4 rounded-2xl border border-line bg-card px-5 py-5">
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-destructive" strokeWidth={2} />
            <div className="min-w-0 flex-1">
              <p className="text-[10.5px] font-bold uppercase tracking-[0.12em] text-ink-3">Scan problem</p>
              <div className="mt-1.5">
                <ScanStateGuide state={scanState} message={error} />
              </div>
              {githubUrl ? (
                <a
                  href={githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-2 inline-flex items-center gap-1 text-[11.5px] font-semibold text-primary"
                >
                  Open the repository's Security tab <ExternalLink className="h-3 w-3" />
                </a>
              ) : null}
            </div>
          </div>
          {needsToken ? (
            <div className="max-w-md">
              <GithubConnectCard onConnected={handleReconnected} title="Replace the GitHub token" />
            </div>
          ) : null}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            <MiniStatCard icon={ShieldAlert} label="Open critical" value={counts.critical ?? 0} loading={loading} />
            <MiniStatCard icon={ShieldAlert} label="Open high" value={counts.high ?? 0} loading={loading} />
            <MiniStatCard icon={ShieldAlert} label="Open medium" value={counts.medium ?? 0} loading={loading} />
            <MiniStatCard icon={ShieldAlert} label="Open low" value={counts.low ?? 0} loading={loading} />
          </div>

          {alerts.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-line bg-card px-6 py-14 text-center">
              <IconTile size="lg" className="mx-auto">
                <ShieldCheck />
              </IconTile>
              <h2 className="mt-3 text-[15px] font-semibold text-ink">No open alerts</h2>
              <p className="mx-auto mt-1 max-w-sm text-[12.5px] leading-relaxed text-ink-2">
                Code scanning has nothing open for {repo}. New findings appear here after the next scan.
              </p>
            </div>
          ) : (
            <AlertTable alerts={alerts} />
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 text-[11.5px] text-ink-3">
            <p>
              {alerts.length} open alert{alerts.length === 1 ? '' : 's'}
              {result?.truncated ? ' (the newest 100 are shown)' : ''}
              {result?.cached ? ' · cached for a few minutes' : ''}
            </p>
            <a href={githubUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 font-semibold text-primary">
              Open the repository's Security tab <ExternalLink className="h-3 w-3" />
            </a>
          </div>
        </>
      )}
    </div>
  );
}
