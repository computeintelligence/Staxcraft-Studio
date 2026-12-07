import { useCallback, useEffect, useState } from 'react';
import { Github, Loader2, Lock, LogOut } from 'lucide-react';
import githubInvoke from '@/lib/githubRepos';
import GithubConnectCard from '@/components/codebase/GithubConnectCard';
import IconTile from '@/components/IconTile';

const SELECT_CLASS =
  'mt-1.5 w-full rounded-xl border border-input bg-background px-3 py-2.5 text-[13px] font-medium outline-none focus:ring-2 focus:ring-ring/40 disabled:opacity-60';

export default function GithubSource({ repo, branch, onRepo, onBranch, disabled }) {
  const [account, setAccount] = useState(null);
  const [checking, setChecking] = useState(true);
  const [repos, setRepos] = useState([]);
  const [branches, setBranches] = useState([]);
  const [loadingRepos, setLoadingRepos] = useState(false);
  const [loadingBranches, setLoadingBranches] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let alive = true;
    githubInvoke('status')
      .then((data) => {
        if (alive && data.connected) setAccount(data);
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

  const loadRepos = useCallback(async () => {
    setLoadingRepos(true);
    setError('');
    try {
      const data = await githubInvoke('repos');
      setRepos(data.repos || []);
    } catch (thrown) {
      setError(thrown.message);
    } finally {
      setLoadingRepos(false);
    }
  }, []);

  useEffect(() => {
    if (account) loadRepos();
  }, [account, loadRepos]);

  useEffect(() => {
    if (!account || !repo) {
      setBranches([]);
      return;
    }
    let alive = true;
    setLoadingBranches(true);
    githubInvoke('branches', { repo })
      .then((data) => {
        if (!alive) return;
        const list = data.branches || [];
        setBranches(list);
        if (!list.includes(branch)) {
          const fallback = list.includes(data.default_branch) ? data.default_branch : list[0] || '';
          onBranch(fallback);
        }
      })
      .catch((thrown) => {
        if (alive) setError(thrown.message);
      })
      .finally(() => {
        if (alive) setLoadingBranches(false);
      });
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [account, repo]);

  if (checking) {
    return (
      <div className="flex min-h-[120px] items-center justify-center rounded-2xl border border-border bg-soft-1">
        <Loader2 className="h-5 w-5 animate-spin text-primary" />
      </div>
    );
  }

  if (!account) {
    return (
      <GithubConnectCard
        disabled={disabled}
        onConnected={(data) => {
          setError('');
          setAccount(data);
        }}
      />
    );
  }

  const disconnect = async () => {
    setError('');
    await githubInvoke('disconnect').catch((thrown) => setError(thrown.message));
    setAccount(null);
    setRepos([]);
    setBranches([]);
    onRepo('');
    onBranch('');
  };

  const selected = repos.find((entry) => entry.full_name === repo);

  return (
    <div className="space-y-3 rounded-[22px] border border-line bg-glass p-4 backdrop-blur-[18px]">
      <div className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2.5">
          <IconTile size="sm" className="h-8 w-8 rounded-[10px] [&_svg]:h-[15px] [&_svg]:w-[15px]">
            <Github />
          </IconTile>
          <div className="min-w-0">
            <p className="truncate text-[12px] font-bold">@{account.login}</p>
            <p className="text-[10.5px] font-medium text-muted-foreground">
              {loadingRepos ? 'Loading repositories' : `${repos.length} repositories`}
            </p>
            {!loadingRepos ? (
              <button
                type="button"
                onClick={loadRepos}
                className="mt-0.5 text-[10.5px] font-bold text-primary hover:underline"
              >
                Refresh
              </button>
            ) : null}
          </div>
        </div>
        <button
          type="button"
          onClick={disconnect}
          disabled={disabled}
          className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-border bg-card px-2 py-1.5 text-[10.5px] font-bold text-muted-foreground transition hover:text-foreground disabled:opacity-60"
        >
          <LogOut className="h-3 w-3" />
          Disconnect
        </button>
      </div>

      <div>
        <label htmlFor="github-repo" className="text-[11px] font-bold uppercase tracking-[0.12em] text-muted-foreground">
          Repository
        </label>
        <select
          id="github-repo"
          value={repo}
          onChange={(event) => onRepo(event.target.value)}
          disabled={disabled || loadingRepos}
          className={SELECT_CLASS}
        >
          <option value="">{loadingRepos ? 'Loading…' : 'Choose a repository'}</option>
          {repos.map((entry) => (
            <option key={entry.full_name} value={entry.full_name}>
              {entry.full_name}
            </option>
          ))}
        </select>
        {selected?.private ? (
          <p className="mt-1.5 flex items-center gap-1 text-[10.5px] font-medium text-muted-foreground">
            <Lock className="h-3 w-3" /> Private repository
          </p>
        ) : null}
      </div>

      <div>
        <label htmlFor="codebase-branch" className="text-[11px] font-bold uppercase tracking-[0.12em] text-muted-foreground">
          Branch
        </label>
        <select
          id="codebase-branch"
          value={branch}
          onChange={(event) => onBranch(event.target.value)}
          disabled={disabled || !repo || loadingBranches}
          className={SELECT_CLASS}
        >
          {branches.length === 0 ? (
            <option value="">{repo ? 'No branches found' : 'Choose a repository first'}</option>
          ) : null}
          {branches.map((name) => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
        </select>
      </div>

      {error ? <p className="text-[11.5px] font-semibold text-destructive">{error}</p> : null}

      {!loadingRepos && repos.length === 0 ? (
        <p className="text-[11px] leading-relaxed text-muted-foreground">
          No repositories came back for this token. If it is a fine-grained token, open it on GitHub and give it access
          to the repositories you want to build.
        </p>
      ) : null}

      <p className="text-[10.5px] leading-relaxed text-muted-foreground">
        The branch archive is stored privately — only the build runner receives a temporary download link.
      </p>
    </div>
  );
}