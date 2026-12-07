import { useCallback, useEffect, useRef, useState } from 'react';
import { Loader2, MonitorSmartphone, RefreshCw } from 'lucide-react';
import IconTile from '@/components/IconTile';
import { base44 } from '@/api/base44Client';
import DesktopBuildForm from '@/components/desktop/DesktopBuildForm';
import DesktopBuildCard from '@/components/desktop/DesktopBuildCard';
import { useToast } from '@/components/ui/use-toast';

const STEPS = [
  'Your website opens in a native window with its own tabbed browser.',
  'GitHub Actions packages an installer for every chosen system.',
  'Each installer is published as a release you can download and share.',
];

const IN_FLIGHT = ['queued', 'building'];

export default function DesktopBuilder() {
  const { toast } = useToast();
  const [builds, setBuilds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    const page = await base44.entities.DesktopBuild.filter({}, { sort: '-created_date', limit: 40 });
    setBuilds(page.items);
    return page.items;
  }, []);

  const buildsRef = useRef([]);
  useEffect(() => {
    buildsRef.current = builds;
  }, [builds]);

  // Running builds are polled and finished ones are re-checked, so a download
  // link always points at the installer that is really in the release.
  const repair = useCallback(async (list, { includeFinished = true } = {}) => {
    const targets = list
      .filter(
        (build) =>
          IN_FLIGHT.includes(build.status) ||
          (includeFinished && build.status === 'success' && build.artifact_url)
      )
      .slice(0, 8);
    await Promise.all(
      targets.map((build) => base44.functions.invoke('desktopSync', { build_id: build.id }).catch(() => null))
    );
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const items = await load();
        if (cancelled) return;
        await repair(items);
        if (!cancelled) await load();
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [load, repair]);

  const active = builds.some((build) => IN_FLIGHT.includes(build.status));

  const pollBuilds = useCallback(async () => {
    await repair(buildsRef.current, { includeFinished: false });
    await load().catch(() => null);
  }, [load, repair]);

  // The webhook is the primary signal; polling covers a missed callback so a
  // finished installer becomes ready without the user refreshing the page.
  useEffect(() => {
    if (!active) return undefined;
    const timer = setInterval(pollBuilds, 7000);
    return () => clearInterval(timer);
  }, [active, pollBuilds]);

  // Background tabs throttle timers, so catch up as soon as this tab is back.
  useEffect(() => {
    const catchUp = () => {
      if (document.visibilityState === 'visible') pollBuilds();
    };
    document.addEventListener('visibilitychange', catchUp);
    window.addEventListener('focus', catchUp);
    return () => {
      document.removeEventListener('visibilitychange', catchUp);
      window.removeEventListener('focus', catchUp);
    };
  }, [pollBuilds]);

  useEffect(() => {
    const unsubscribe = base44.entities.DesktopBuild.subscribe((event) => {
      if (!event?.data?.id) return;
      setBuilds((prev) => {
        const others = prev.filter((item) => item.id !== event.data.id);
        if (event.type === 'delete') return others;
        return [event.data, ...others].sort((a, b) =>
          String(b.created_date || '').localeCompare(String(a.created_date || ''))
        );
      });
    });
    return unsubscribe;
  }, []);

  const compile = async (request) => {
    setBusy(true);
    try {
      const response = await base44.functions.invoke('desktopBuild', request);
      const data = response?.data || {};
      if (data.error) {
        toast({ variant: 'destructive', title: 'The compilers did not start', description: data.error });
      } else {
        toast({
          title: 'Desktop build started',
          description: `${data.builds?.length || 1} installer${data.builds?.length === 1 ? '' : 's'} are being packaged.`,
        });
      }
      await load();
    } finally {
      setBusy(false);
    }
  };

  const refresh = async () => {
    setRefreshing(true);
    try {
      await repair(builds);
      await load();
    } finally {
      setRefreshing(false);
    }
  };

  return (
    <div className="animate-fade-up space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="page-title text-[26px] text-ink sm:text-[32px]">Desktop converter</h1>
          <p className="mt-1 text-[12.5px] font-medium text-muted-foreground">
            Turn any website into a Windows, macOS or Linux app.
          </p>
        </div>
        <button
          type="button"
          onClick={refresh}
          disabled={refreshing}
          className="inline-flex items-center gap-1.5 rounded-xl border border-border px-3 py-2 text-[11.5px] font-bold transition hover:bg-muted disabled:opacity-60"
        >
          <RefreshCw className={refreshing ? 'h-3.5 w-3.5 animate-spin' : 'h-3.5 w-3.5'} />
          Refresh
        </button>
      </header>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_300px]">
        <DesktopBuildForm onCompile={compile} busy={busy} />

        <section className="rounded-[24px] border border-line bg-glass p-5 backdrop-blur-[18px]">
          <IconTile size="sm">
            <MonitorSmartphone />
          </IconTile>
          <h2 className="mt-3 text-[13.5px] font-semibold text-ink">How desktop compilation works</h2>
          <ol className="mt-2 space-y-2">
            {STEPS.map((step, index) => (
              <li key={step} className="flex gap-2 text-[11.5px] leading-relaxed text-muted-foreground">
                <span className="grid h-4 w-4 shrink-0 place-items-center rounded-full bg-card text-[9.5px] font-bold text-primary">
                  {index + 1}
                </span>
                {step}
              </li>
            ))}
          </ol>
          <p className="mt-3 border-t border-border/70 pt-3 text-[11px] leading-relaxed text-muted-foreground">
            macOS and Windows installers are unsigned on this plan, so the operating system may ask for confirmation
            the first time the app opens.
          </p>
        </section>
      </div>

      <section>
        <div className="mb-2 flex items-center justify-between">
          <h2 className="text-[14px] font-bold">Desktop builds</h2>
          <span className="text-[11px] font-semibold text-muted-foreground">
            {builds.length} recent
          </span>
        </div>

        {loading ? (
          <div className="flex min-h-[180px] items-center justify-center rounded-2xl border border-border">
            <Loader2 className="h-6 w-6 animate-spin text-primary" />
          </div>
        ) : builds.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border px-6 py-12 text-center">
            <h3 className="text-[14px] font-bold">No desktop builds yet</h3>
            <p className="mx-auto mt-1 max-w-sm text-[12px] leading-relaxed text-muted-foreground">
              Name your app, add the website address and choose the systems you want to ship.
            </p>
          </div>
        ) : (
          <ul className="space-y-2">
            {builds.map((build) => (
              <DesktopBuildCard key={build.id} build={build} />
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}