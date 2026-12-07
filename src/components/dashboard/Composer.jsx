import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Plus, Link2, Code2, Paperclip, Send, Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';
import { WEBSITE_URL_RE, normalizeUrl } from '@/lib/validation';

const MODES = [
  { key: 'website', label: 'Website to app', icon: Link2 },
  { key: 'codebase', label: 'Upload codebase', icon: Code2 },
];

export default function Composer() {
  const navigate = useNavigate();
  const [mode, setMode] = useState('website');
  const [url, setUrl] = useState('');
  const [error, setError] = useState('');

  const start = (event) => {
    event.preventDefault();
    const site = normalizeUrl(url);
    if (mode !== 'codebase' && !WEBSITE_URL_RE.test(site)) {
      setError('Enter the full address of your site, for example https://yourstore.com.');
      return;
    }
    setError('');
    if (mode === 'codebase') {
      navigate(site ? `/codebase?site_url=${encodeURIComponent(site)}` : '/codebase');
      return;
    }
    navigate(`/app/new?url=${encodeURIComponent(site)}`);
  };

  return (
    <div className="rounded-[20px] border border-surface-line bg-surface p-2.5 shadow-[0_1px_0_rgba(255,255,255,0.6)_inset]">
      <div className="flex flex-wrap items-center justify-between gap-2 px-2 pb-2 pt-1 text-[11px] text-ink-3">
        <span className="flex items-center gap-1.5 font-medium">
          <Sparkles className="h-3.5 w-3.5 text-primary" strokeWidth={1.8} />
          Start a new build
        </span>
        <Link to="/pricing" className="flex items-center gap-1.5 font-medium text-primary hover:underline">
          Unlock more with Pro
        </Link>
      </div>

      <form onSubmit={start} className="rounded-[15px] bg-surface-2 p-2">
        <div className="flex items-center gap-2.5 px-2.5 py-1.5">
          <Plus className="h-[18px] w-[18px] shrink-0 text-ink-3" strokeWidth={1.8} />
          <span className="h-5 w-px shrink-0 bg-surface-line" aria-hidden="true" />
          <input
            value={url}
            onChange={(event) => {
              setUrl(event.target.value);
              setError('');
            }}
            type="text"
            inputMode="url"
            placeholder='Example: "https://yourstore.com"'
            aria-label="Website address"
            aria-invalid={Boolean(error)}
            className="min-w-0 flex-1 border-0 bg-transparent text-[13.5px] text-ink outline-none"
          />
          <button
            type="submit"
            aria-label="Start building"
            title="Start building"
            className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-primary text-white shadow-[0_8px_16px_-10px_rgba(90,73,221,0.9)] transition-transform duration-200 hover:scale-105"
          >
            <Send className="h-[17px] w-[17px]" strokeWidth={1.8} />
          </button>
        </div>

        {error ? (
          <p role="alert" className="mt-1 px-2.5 text-[11.5px] font-medium text-destructive">
            {error}
          </p>
        ) : null}

        <div className="mt-1 flex flex-wrap items-center gap-2 px-1 pb-0.5">
          {MODES.map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              type="button"
              onClick={() => {
                setMode(key);
                setError('');
              }}
              aria-pressed={mode === key}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11.5px] transition-all duration-200',
                mode === key
                  ? 'bg-primary font-semibold text-white shadow-[0_8px_16px_-10px_rgba(90,73,221,0.9)]'
                  : 'bg-surface font-medium text-ink-2 hover:text-ink'
              )}
            >
              <Icon className="h-[14px] w-[14px]" strokeWidth={1.8} />
              {label}
            </button>
          ))}

          <span className="flex-1" />

          <Link
            to="/codebase"
            aria-label="Upload a codebase archive"
            title="Upload a codebase archive"
            className="grid h-8 w-8 place-items-center rounded-full bg-surface text-ink-2 transition-colors hover:text-ink"
          >
            <Paperclip className="h-[16px] w-[16px]" strokeWidth={1.8} />
          </Link>
        </div>
      </form>
    </div>
  );
}
