import { useState } from 'react';
import { ChevronDown, Database, Eye, EyeOff, ShieldCheck } from 'lucide-react';
import { cn } from '@/lib/utils';
import IconTile from '@/components/IconTile';
import StatusPill from '@/components/StatusPill';

const FIELD =
  'mt-2 w-full rounded-[14px] border border-line bg-glass-2 px-3.5 py-2.5 text-[13px] font-medium text-ink outline-none transition duration-200 placeholder:text-ink-3 focus:border-primary/45 focus:ring-2 focus:ring-primary/20 disabled:opacity-60';

const LABEL = 'text-[10px] font-bold uppercase tracking-[0.16em] text-ink-3';

const CODE = 'rounded-md border border-line bg-glass-2 px-1 py-px font-mono text-[10px] text-ink-2';

export default function SupabaseConfig({ url, anonKey, onUrl, onKey, disabled }) {
  const [open, setOpen] = useState(false);
  const [reveal, setReveal] = useState(false);
  const configured = Boolean(String(url || '').trim() && String(anonKey || '').trim());

  return (
    <section className="overflow-hidden rounded-[24px] border border-line bg-glass shadow-[0_1px_0_rgba(255,255,255,0.6)_inset,0_22px_48px_-32px_rgba(70,60,140,0.45)] backdrop-blur-[20px]">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        className="flex w-full items-center gap-3 px-4 py-4 text-left transition-colors duration-200 hover:bg-glass-2/50"
      >
        <IconTile size="md">
          <Database />
        </IconTile>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[13px] font-semibold tracking-[-0.01em]">
            Database &amp; Backend Configuration (Supabase)
          </span>
          <span className="mt-0.5 block text-[11px] font-medium text-ink-3">
            {configured ? 'Connected to your Supabase project' : 'Optional — connect your app straight to Supabase'}
          </span>
        </span>
        <StatusPill
          status={configured ? 'success' : 'idle'}
          label={configured ? 'Configured' : 'Optional'}
          className="shrink-0"
        />
        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-line bg-glass-2 text-ink-2">
          <ChevronDown
            className={cn('h-4 w-4 transition-transform duration-300', open && 'rotate-180')}
            strokeWidth={1.7}
          />
        </span>
      </button>

      {open ? (
        <div className="space-y-4 border-t border-line px-4 pb-4 pt-4">
          <div>
            <label htmlFor="supabase-url" className={LABEL}>
              SUPABASE_URL
            </label>
            <input
              id="supabase-url"
              type="url"
              inputMode="url"
              value={url}
              onChange={(event) => onUrl(event.target.value)}
              placeholder="https://your-project.supabase.co"
              disabled={disabled}
              className={FIELD}
            />
            <p className="mt-1.5 text-[10.5px] leading-relaxed text-ink-3">Public project URL.</p>
          </div>

          <div>
            <label htmlFor="supabase-anon-key" className={LABEL}>
              SUPABASE_ANON_KEY
            </label>
            <div className="relative">
              <input
                id="supabase-anon-key"
                type={reveal ? 'text' : 'password'}
                autoComplete="off"
                spellCheck={false}
                value={anonKey}
                onChange={(event) => onKey(event.target.value)}
                placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6..."
                disabled={disabled}
                className={cn(FIELD, 'pr-11 font-mono text-[12px]')}
              />
              <button
                type="button"
                onClick={() => setReveal((value) => !value)}
                aria-label={reveal ? 'Hide the anon key' : 'Show the anon key'}
                className="absolute right-1.5 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-full text-ink-3 transition-colors duration-200 hover:bg-glass hover:text-ink"
              >
                {reveal ? <EyeOff className="h-3.5 w-3.5" strokeWidth={1.7} /> : <Eye className="h-3.5 w-3.5" strokeWidth={1.7} />}
              </button>
            </div>
            <p className="mt-1.5 text-[10.5px] leading-relaxed text-ink-3">Public anonymous API key.</p>
          </div>

          <div className="flex gap-2.5 rounded-[16px] border border-warning/30 bg-warning/10 px-3.5 py-3">
            <span className="mt-px grid h-6 w-6 shrink-0 place-items-center rounded-full bg-warning/20 text-warning">
              <ShieldCheck className="h-3.5 w-3.5" strokeWidth={1.7} />
            </span>
            <p className="text-[11px] leading-relaxed text-ink-2">
              <span className="font-bold text-ink">Security Best Practice:</span> Only input your public anonymous key (
              <span className="font-mono">anon</span>). Ensure your Supabase database is protected with proper{' '}
              <span className="font-bold text-ink">Row Level Security (RLS)</span> policies, as client-side app binaries
              are accessible to end-users. Never compile secret service role or master keys.
            </p>
          </div>

          <p className="text-[10.5px] leading-relaxed text-ink-3">
            These values are written into the build as <span className={CODE}>VITE_</span> and{' '}
            <span className={CODE}>REACT_APP_</span> variables, a <span className={CODE}>config.json</span> file and a
            runtime global, so your app reaches Supabase without a local server. They ship inside the app and can be read
            by anyone who has it — that is why only the public key belongs here.
          </p>
        </div>
      ) : null}
    </section>
  );
}