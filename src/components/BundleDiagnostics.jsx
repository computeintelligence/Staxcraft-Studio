import { useCallback, useEffect, useState } from 'react';
import { AlertTriangle, CheckCircle2, HelpCircle, Loader2, RefreshCw, XCircle } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import BundleVerificationFacts from '@/components/BundleVerificationFacts';

const VIEWS = {
  verified: {
    icon: CheckCircle2,
    badge: 'Local loading checked',
    badgeClass: 'bg-success/10 text-success',
    title: 'The local web origin passed its runner checks',
    hint: 'Mobile checks verify native configuration and copied assets; desktop checks also load the app and refresh a nested route. An installed-device launch is a separate check.',
  },
  bundled: {
    icon: AlertTriangle,
    badge: 'Files bundled only',
    badgeClass: 'bg-warning/10 text-warning',
    title: 'Local-origin verification is not confirmed',
    hint: 'Rebuild to use the updated local-origin wrapper and record its verification results.',
  },
  missing: {
    icon: AlertTriangle,
    badge: 'Bundling skipped',
    badgeClass: 'bg-warning/10 text-warning',
    title: 'The app was compiled without your files',
    hint: 'This is why only the splash screen and icon appear. The workflow in the connected GitHub repository needs updating — the next compile rewrites it automatically, so build again.',
  },
  failed: {
    icon: XCircle,
    badge: 'Bundling stopped',
    badgeClass: 'bg-destructive/10 text-destructive',
    title: 'The runner could not prepare your archive',
    hint: 'Fix what the message above mentions and compile again.',
  },
  running: {
    icon: Loader2,
    badge: 'Bundling',
    badgeClass: 'bg-primary/10 text-primary',
    title: 'The runner is preparing your files',
    hint: 'This panel updates when the step finishes.',
  },
  unknown: {
    icon: HelpCircle,
    badge: 'Not available',
    badgeClass: 'bg-muted text-muted-foreground',
    title: 'This build could not be checked',
    hint: 'Build again to record a fresh runner log.',
  },
};

export default function BundleDiagnostics({ build, kind = 'mobile' }) {
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const check = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await base44.functions.invoke('bundleDiagnostics', { build_id: build.id, kind });
      setResult(response?.data || null);
    } catch (err) {
      setError(err?.response?.data?.error || err?.message || 'The runner log could not be read.');
    } finally {
      setLoading(false);
    }
  }, [build.id, kind]);

  useEffect(() => {
    check();
  }, [check, build.status]);

  if (result?.state === 'not_applicable') return null;

  const view = VIEWS[result?.state] || VIEWS.unknown;
  const Icon = view.icon;
  const spinning = loading || result?.state === 'running';

  return (
    <section className="mt-4 rounded-2xl border border-border bg-soft-1 p-4">
      <div className="flex flex-wrap items-center gap-2">
        <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10.5px] font-bold uppercase tracking-[0.08em] ${view.badgeClass}`}>
          <Icon className={`h-3 w-3 ${spinning ? 'animate-spin' : ''}`} />
          {view.badge}
        </span>
        <p className="text-[12px] font-bold">{view.title}</p>
      </div>

      <p className="mt-2 text-[11.5px] leading-relaxed text-muted-foreground">
        {error
          ? error
          : result?.state === 'bundled' && result.files
            ? `${result.files} files from your archive were copied into the app.`
            : result?.message || 'Reading the compiler log…'}
      </p>

      <BundleVerificationFacts result={result} />
      <p className="mt-1.5 text-[11.5px] leading-relaxed text-muted-foreground">{view.hint}</p>

      <button
        type="button"
        onClick={check}
        disabled={loading}
        className="mt-3 inline-flex items-center gap-1.5 text-[11.5px] font-bold text-primary transition hover:underline disabled:opacity-50"
      >
        <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
        Check the runner again
      </button>
    </section>
  );
}