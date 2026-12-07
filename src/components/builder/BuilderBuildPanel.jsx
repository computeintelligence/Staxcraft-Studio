import { useEffect, useState } from 'react';
import { ArrowUpRight, Copy, Download, Loader2, Rocket, Smartphone, Monitor, WifiOff } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { useToast } from '@/components/ui/use-toast';
import StatusPill from '@/components/StatusPill';
import { Switch } from '@/components/ui/switch';
import { ARTIFACT_LABELS, BUILD_TARGETS, artifactLinks } from '@/lib/builderProjects';

function ArtifactLinks({ urls, keys, icon: Icon }) {
  const links = artifactLinks(urls).filter((link) => keys.includes(link.key));
  if (!links.length) return null;
  return (
    <div className="flex flex-wrap gap-1.5">
      {links.map(({ key, label, url }) => (
        <a
          key={key}
          href={url}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-glass-2 px-2.5 py-1.5 text-[11px] font-semibold text-ink transition hover:border-primary/40 hover:text-primary"
        >
          <Icon className="h-3.5 w-3.5" />
          {label}
          <Download className="h-3 w-3 opacity-60" />
        </a>
      ))}
    </div>
  );
}

function TargetCard({ target, project, onBuild, busy, offline }) {
  const config = BUILD_TARGETS[target];
  const status = project[config.statusKey] || 'idle';
  const Icon = target === 'mobile' ? Smartphone : Monitor;
  const building = status === 'building' || busy;

  return (
    <div className="rounded-2xl border border-line bg-glass p-3.5">
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="grid h-8 w-8 place-items-center rounded-xl bg-primary/10 text-primary">
            <Icon className="h-4 w-4" />
          </span>
          <div>
            <p className="text-[12.5px] font-semibold text-ink">{config.label}</p>
            <p className="text-[10.5px] text-ink-3">{config.hint}</p>
          </div>
        </div>
        <StatusPill status={status} />
      </div>

      <button
        type="button"
        onClick={() => onBuild(target)}
        disabled={building}
        className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-primary px-3 py-2 text-[12px] font-bold text-primary-foreground transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {building ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Rocket className="h-3.5 w-3.5" />}
        {building ? 'Compiling…' : status === 'completed' ? 'Rebuild' : `Compile ${config.label.toLowerCase()}`}
      </button>

      {status === 'completed' ? (
        <p className="mt-2 text-[10.5px] leading-relaxed text-ink-3">
          {offline ? 'Built from the offline bundle.' : 'Built from the published site.'}
        </p>
      ) : null}

      <div className="mt-2">
        <ArtifactLinks
          urls={project.artifact_urls}
          keys={target === 'mobile' ? ['android', 'aab', 'ios'] : ['windows', 'macos', 'linux']}
          icon={Download}
        />
      </div>
    </div>
  );
}

export default function BuilderBuildPanel({ project, onChange, onPublish, publishing }) {
  const { toast } = useToast();
  const [offline, setOffline] = useState(false);
  const [busy, setBusy] = useState('');
  const [copied, setCopied] = useState(false);
  const [live, setLive] = useState(project);

  useEffect(() => setLive(project), [project]);

  // Build webhooks write the status; the subscription makes the pills and the
  // download buttons appear without a refresh.
  useEffect(() => {
    const unsubscribe = base44.entities.BuilderProject.subscribe((event) => {
      if (event.data?.id !== project.id) return;
      setLive((previous) => ({ ...previous, ...event.data }));
      onChange?.();
    });
    return unsubscribe;
  }, [project.id, onChange]);

  const building = ['building'].includes(live.mobile_build_status) || ['building'].includes(live.desktop_build_status);
  useEffect(() => {
    if (!building) return undefined;
    const timer = setInterval(async () => {
      const record = await base44.entities.BuilderProject.get(project.id).catch(() => null);
      if (!record) return;
      setLive((previous) => ({ ...previous, ...record }));
      onChange?.();
    }, 10000);
    return () => clearInterval(timer);
  }, [building, project.id, onChange]);

  const build = async (target) => {
    if (!live.published_url) {
      toast({
        variant: 'destructive',
        title: 'Publish first',
        description: 'The compilers need a live URL (or enable the offline bundle).',
      });
      return;
    }
    setBusy(target);
    try {
      const response = await base44.functions.invoke('builderBuild', {
        project_id: live.id,
        target,
        offline,
      });
      const data = response?.data || {};
      if (data.error) throw new Error(data.error);
      if (data.project) {
        setLive(data.project);
        onChange?.();
      }
      toast({
        title: `${BUILD_TARGETS[target].label} build started`,
        description: offline
          ? 'The runner is compiling the offline bundle.'
          : 'The runner is compiling the published site.',
      });
    } catch (error) {
      // The function marks the target failed before returning the error.
      onChange?.();
      toast({
        variant: 'destructive',
        title: 'The build did not start',
        description: error?.message || 'Try again in a moment.',
      });
    } finally {
      setBusy('');
    }
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(live.published_url || '');
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      toast({ variant: 'destructive', title: 'Copy failed', description: 'Select the link and copy it manually.' });
    }
  };

  return (
    <div className="space-y-3">
      <section className="rounded-2xl border border-line bg-glass p-4">
        <h2 className="text-[13px] font-semibold text-ink">Publish</h2>
        <p className="mt-0.5 text-[11px] leading-relaxed text-ink-3">
          Publishing stores the rendered page and gives the compilers a live address to wrap.
        </p>

        {live.published_url ? (
          <div className="mt-2.5 space-y-2">
            <div className="flex items-center gap-1.5 rounded-xl border border-line bg-glass-2 px-2.5 py-2">
              <a
                href={live.published_url}
                target="_blank"
                rel="noreferrer"
                className="min-w-0 flex-1 truncate font-mono text-[10.5px] text-primary hover:underline"
              >
                {live.published_url}
              </a>
              <button
                type="button"
                onClick={copy}
                className="grid h-6 w-6 shrink-0 place-items-center rounded-md text-ink-3 transition hover:bg-muted hover:text-ink"
                aria-label="Copy published URL"
              >
                <Copy className="h-3.5 w-3.5" />
              </button>
              <a
                href={live.published_url}
                target="_blank"
                rel="noreferrer"
                className="grid h-6 w-6 shrink-0 place-items-center rounded-md text-ink-3 transition hover:bg-muted hover:text-ink"
                aria-label="Open published site"
              >
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </div>
            <button
              type="button"
              onClick={onPublish}
              disabled={publishing}
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-line px-3 py-2 text-[12px] font-bold text-ink transition hover:bg-muted disabled:opacity-60"
            >
              {publishing ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null}
              {publishing ? 'Publishing…' : 'Republish changes'}
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={onPublish}
            disabled={publishing}
            className="mt-2.5 inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-ink px-3 py-2.5 text-[12px] font-bold text-white transition hover:brightness-110 disabled:opacity-60"
          >
            {publishing ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Rocket className="h-3.5 w-3.5" />}
            {publishing ? 'Publishing…' : 'Publish site'}
          </button>
        )}

        <p className="mt-2 text-[10px] text-ink-3">{copied ? 'Link copied.' : ''}</p>
      </section>

      <section className="rounded-2xl border border-line bg-glass p-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-[13px] font-semibold text-ink">Compile app</h2>
            <p className="mt-0.5 text-[11px] leading-relaxed text-ink-3">Ship installers from the same design.</p>
          </div>
          <span className="rounded-full border border-line bg-glass-2 px-2 py-1 text-[9.5px] font-bold uppercase tracking-[0.12em] text-ink-3">
            GitHub Actions
          </span>
        </div>

        <label className="mt-3 flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-line bg-glass-2 px-3 py-2.5">
          <span className="flex items-center gap-2">
            <WifiOff className="h-4 w-4 text-ink-3" />
            <span>
              <span className="block text-[11.5px] font-semibold text-ink">Offline bundle mode</span>
              <span className="block text-[10px] text-ink-3">Package the HTML/CSS into a ZIP the runner builds offline.</span>
            </span>
          </span>
          <Switch checked={offline} onCheckedChange={setOffline} aria-label="Offline bundle mode" />
        </label>

        <div className="mt-2.5 space-y-2">
          <TargetCard target="mobile" project={live} onBuild={build} busy={busy === 'mobile'} offline={offline} />
          <TargetCard target="desktop" project={live} onBuild={build} busy={busy === 'desktop'} offline={offline} />
        </div>

        <p className="mt-2.5 text-[10px] leading-relaxed text-ink-3">
          Downloads appear here as soon as the runner posts back. {ARTIFACT_LABELS.android} and {ARTIFACT_LABELS.aab} come
          from the mobile pipeline; Windows, macOS and Linux installers from the desktop pipeline.
        </p>
      </section>
    </div>
  );
}
