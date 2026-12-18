import { useState } from 'react';
import { Github, Loader2 } from 'lucide-react';
import githubInvoke from '@/lib/githubRepos';
import IconTile from '@/components/IconTile';

const TOKEN_URL = 'https://github.com/settings/tokens/new?scopes=repo,security_events&description=MyApps%20Converter';

export default function GithubConnectCard({ onConnected, disabled, title = 'Connect your GitHub' }) {
  const [token, setToken] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const submit = async (event) => {
    event.preventDefault();
    event.stopPropagation();
    setError('');
    if (!token.trim()) return setError('Paste a token to connect GitHub.');
    setBusy(true);
    try {
      const data = await githubInvoke('connect', { token: token.trim() });
      setToken('');
      onConnected(data);
    } catch (thrown) {
      setError(thrown.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-3 rounded-[22px] border border-line bg-glass p-4 backdrop-blur-[18px]">
      <div className="flex items-start gap-2.5">
        <IconTile size="sm" className="h-8 w-8 rounded-[10px] [&_svg]:h-[15px] [&_svg]:w-[15px]">
          <Github />
        </IconTile>
        <div className="min-w-0">
          <p className="text-[12px] font-bold">{title}</p>
          <p className="mt-0.5 text-[11px] leading-relaxed text-muted-foreground">
            Create a token with the <span className="font-semibold">repo</span> and{' '}
            <span className="font-semibold">security_events</span> scopes (fine-grained tokens need repository read
            access plus Code scanning alerts: read), then paste it here. It is kept private on your account and only the
            compiler uses it to read your repositories and their scan alerts.
          </p>
        </div>
      </div>

      <a
        href={TOKEN_URL}
        target="_blank"
        rel="noreferrer"
        className="inline-flex items-center gap-1.5 text-[11.5px] font-bold text-primary hover:underline"
      >
        Create a GitHub token
      </a>

      <div>
        <label htmlFor="github-token" className="text-[11px] font-bold uppercase tracking-[0.12em] text-muted-foreground">
          Access token
        </label>
        <input
          id="github-token"
          type="password"
          autoComplete="off"
          value={token}
          onChange={(event) => setToken(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter') {
              event.preventDefault();
              if (!disabled && !busy) submit(event);
            }
          }}
          placeholder="ghp_..."
          disabled={disabled || busy}
          className="mt-1.5 w-full rounded-xl border border-input bg-background px-3 py-2.5 font-mono text-[12px] outline-none focus:ring-2 focus:ring-ring/40 disabled:opacity-60"
        />
      </div>

      {error ? <p className="text-[11.5px] font-semibold text-destructive">{error}</p> : null}

      <button
        type="button"
        onClick={submit}
        disabled={disabled || busy}
        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-3 py-2.5 text-[12px] font-bold text-primary-foreground transition hover:brightness-110 disabled:opacity-60"
      >
        {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Github className="h-3.5 w-3.5" />}
        {busy ? 'Checking the token' : 'Connect GitHub'}
      </button>
    </div>
  );
}