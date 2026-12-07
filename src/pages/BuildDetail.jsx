import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import moment from 'moment';
import { AlertTriangle, ArrowLeft, Download, Loader2, RefreshCw, Settings2 } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { useAuth } from '@/lib/AuthContext';
import { isFreePlan } from '@/lib/plan';
import { useToast } from '@/components/ui/use-toast';
import BuildProgressBar from '@/components/BuildProgressBar';
import BuildSteps from '@/components/BuildSteps';
import BundleDiagnostics from '@/components/BundleDiagnostics';
import BuildSyncBar from '@/components/BuildSyncBar';
import PlatformIcon from '@/components/PlatformIcon';
import ProgressRing from '@/components/ProgressRing';
import StatusPill from '@/components/StatusPill';
import { PLATFORM_FILE, describeBuild } from '@/lib/buildStages';
import { nativePlatformLabel } from '@/lib/platformLabel';
import { domainOf } from '@/lib/validation';

export default function BuildDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { user } = useAuth();
  const watermark = isFreePlan(user);
  const [build, setBuild] = useState(null);
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [retrying, setRetrying] = useState(false);

  const loadBuild = useCallback(async () => {
    setLoading(true);
    setLoadError('');
    setNotFound(false);
    try {
      const record = await base44.entities.Build.get(id);
      setBuild(record);
      if (record?.project_id) {
        const parent = await base44.entities.Project.get(record.project_id).catch(() => null);
        setProject(parent);
      }
    } catch (err) {
      const status = err?.response?.status ?? err?.status;
      if (status === 404) setNotFound(true);
      else setLoadError(err?.response?.data?.error || err?.message || 'This build could not be loaded.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadBuild();
  }, [loadBuild]);

  useEffect(() => {
    const unsubscribe = base44.entities.Build.subscribe((event) => {
      if (event.data?.id === id) {
        setBuild((prev) => (prev ? { ...prev, ...event.data } : event.data));
      }
    });
    return unsubscribe;
  }, [id]);

  useEffect(() => {
    if (!notFound) return undefined;
    const meta = document.createElement('meta');
    meta.name = 'prerender-status-code';
    meta.content = '404';
    document.head.appendChild(meta);
    return () => {
      document.head.removeChild(meta);
    };
  }, [notFound]);

  const handleRetry = async () => {
    if (!build) return;
    setRetrying(true);
    try {
      const response = await base44.functions.invoke('triggerBuild', {
        project_id: build.project_id,
        platform: build.platform,
      });
      const data = response?.data || {};
      if (data.build_id) {
        setBuild(null);
        setLoading(true);
        navigate(`/builds/${data.build_id}`);
        return;
      }
      toast({ variant: 'destructive', title: 'Build could not start', description: data.error || 'Please try again.' });
    } catch (err) {
      toast({
        variant: 'destructive',
        title: 'Build could not start',
        description: err?.response?.data?.error || err?.message || 'Please try again.',
      });
    } finally {
      setRetrying(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
      </div>
    );
  }

  if (loadError && !build) {
    return (
      <div className="mx-auto max-w-md rounded-2xl border border-border bg-card p-8 text-center">
        <AlertTriangle className="mx-auto h-6 w-6 text-warning" />
        <p className="mt-2 text-[15px] font-bold">We couldn&apos;t load this build</p>
        <p className="mt-1 text-[12.5px] leading-relaxed text-muted-foreground">{loadError}</p>
        <button
          type="button"
          onClick={loadBuild}
          className="mt-4 inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-[12.5px] font-bold text-primary-foreground transition hover:brightness-110"
        >
          <RefreshCw className="h-4 w-4" />
          Try again
        </button>
      </div>
    );
  }

  if (notFound || !build) {
    return (
      <div className="mx-auto max-w-md rounded-2xl border border-border p-8 text-center">
        <p className="text-[15px] font-bold">This build no longer exists</p>
        <p className="mt-1 text-[12.5px] text-muted-foreground">It may have been removed with its app.</p>
        <Link to="/builds" className="mt-4 inline-block text-[12.5px] font-bold text-primary hover:underline">
          Back to build history
        </Link>
      </div>
    );
  }

  const { progress } = describeBuild(build);
  const isRunning = build.status === 'queued' || build.status === 'building';
  const file = PLATFORM_FILE[build.platform] || '.apk';

  return (
    <div className="animate-fade-up space-y-5">
      <header>
        <Link
          to="/builds"
          className="inline-flex items-center gap-1.5 text-[11.5px] font-bold text-muted-foreground transition hover:text-foreground"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Build history
        </Link>
        <div className="mt-2 flex flex-wrap items-center gap-3">
          <PlatformIcon platform={build.platform} size="lg" />
          <div className="min-w-0 flex-1">
            <h1 className="truncate page-title text-[23px] text-ink sm:text-[27px]">
              {build.app_name || 'Untitled app'}
            </h1>
            <p className="mt-0.5 text-[12px] font-medium text-muted-foreground">
              {nativePlatformLabel(build.platform)} build {file}
              {build.version_name ? ` · v${build.version_name}` : ''} · started {moment(build.created_date).fromNow()}
            </p>
          </div>
          <StatusPill status={build.status} />
        </div>
      </header>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_280px]">
        <section className="rounded-2xl bg-soft-3 p-5">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div>
              <h2 className="text-[14px] font-bold">Compilation progress</h2>
              <p className="mt-0.5 text-[11.5px] font-medium text-muted-foreground">
                {isRunning ? 'Updating live as the build progresses' : build.status === 'success' ? 'Finished' : 'Stopped'}
              </p>
            </div>
            <ProgressRing value={progress} size={46} stroke={4} />
          </div>
          <BuildProgressBar value={progress} status={build.status} />
          <div className="mt-4">
            <BuildSteps build={build} />
          </div>
          <BuildSyncBar build={build} onSynced={(next) => setBuild(next)} />
          {project?.source_type === 'zip_codebase' ? (
            <BundleDiagnostics build={build} />
          ) : null}
        </section>

        <div className="space-y-4">
          {build.status === 'success' && build.artifact_url ? (
            <section className="rounded-2xl border border-border bg-soft-2 p-5">
              <h2 className="text-[13.5px] font-bold">Your binary is ready</h2>
              <p className="mt-1 text-[11.5px] leading-relaxed text-muted-foreground">
                Download the signed {file} file and install it on a device, or upload it to the store console.
              </p>
              <a
                href={build.artifact_url}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-3 py-2.5 text-[12.5px] font-bold text-primary-foreground transition hover:brightness-110"
              >
                <Download className="h-4 w-4" />
                Download {build.version_name ? `v${build.version_name} ` : ''}
                {file}
              </a>
            </section>
          ) : null}

          {build.status === 'success' && build.platform === 'android' ? (
            <section className="rounded-2xl border border-border bg-card p-5">
              <h2 className="text-[13.5px] font-bold">If your phone says “App not installed”</h2>
              <ul className="mt-2 space-y-1.5 text-[11.5px] leading-relaxed text-muted-foreground">
                <li>
                  · Later updates install straight over the previous build of{' '}
                  <span className="font-mono text-[10.5px] font-semibold text-foreground">
                    {project?.package_name || 'this app'}
                  </span>
                  . Only a copy built before the shared signing key existed needs uninstalling once.
                </li>
                <li>· Confirm the whole file downloaded: an interrupted download or an HTML page saved as .apk also fails.</li>
                <li>· Allow “Install unknown apps” for your browser or file manager.</li>
              </ul>
            </section>
          ) : null}

          {build.status === 'success' && build.platform === 'android_tv' ? (
            <section className="rounded-2xl border border-border bg-card p-5">
              <h2 className="text-[13.5px] font-bold">Install it on your TV</h2>
              <ul className="mt-2 space-y-1.5 text-[11.5px] leading-relaxed text-muted-foreground">
                <li>· Sideload the {file} with a TV file-transfer app, or run <span className="font-mono text-[10.5px] font-semibold text-foreground">adb install</span> against the television.</li>
                <li>· The app appears in the Android TV launcher with its banner and opens with the remote.</li>
                <li>· Updates install over the previous build of <span className="font-mono text-[10.5px] font-semibold text-foreground">{project?.package_name || 'this app'}</span>.</li>
              </ul>
            </section>
          ) : null}

          {build.status === 'failed' ? (
            <section className="rounded-2xl border border-border bg-soft-1 p-5">
              <h2 className="text-[13.5px] font-bold">Build stopped</h2>
              <p className="mt-1 text-[11.5px] leading-relaxed text-muted-foreground">
                {build.build_logs?.find((log) => log.status === 'failed')?.message ||
                  'The compiler reported an error. Check the steps above.'}
              </p>
              <button
                type="button"
                onClick={handleRetry}
                disabled={retrying}
                className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-3 py-2.5 text-[12.5px] font-bold text-primary-foreground transition hover:brightness-110 disabled:opacity-60"
              >
                {retrying ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
                Try again
              </button>
              <Link
                to="/settings"
                className="mt-2 inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-border px-3 py-2 text-[11.5px] font-bold transition hover:bg-muted"
              >
                <Settings2 className="h-3.5 w-3.5" />
                Check pipeline setup
              </Link>
            </section>
          ) : null}

          <section className="rounded-2xl border border-border bg-card p-5">
            <h2 className="text-[13.5px] font-bold">App details</h2>
            <dl className="mt-3 space-y-2 text-[11.5px]">
              <div className="flex justify-between gap-3">
                <dt className="font-semibold text-muted-foreground">Platform</dt>
                <dd className="font-semibold">{nativePlatformLabel(build.platform)}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="font-semibold text-muted-foreground">Version</dt>
                <dd className="font-semibold">
                  {build.version_name ? `v${build.version_name} · ${build.version_code || 1}` : '—'}
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="font-semibold text-muted-foreground">Website</dt>
                <dd className="max-w-[60%] truncate text-right font-semibold">
                  {project ? domainOf(project.website_url) : '—'}
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="font-semibold text-muted-foreground">Package</dt>
                <dd className="max-w-[60%] truncate text-right font-mono text-[10.5px] font-semibold">
                  {project?.package_name || '—'}
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="font-semibold text-muted-foreground">Watermark</dt>
                <dd className="font-semibold">{watermark ? 'On (Free plan)' : 'Off (paid plan)'}</dd>
              </div>
            </dl>
            {project ? (
              <Link
                to={`/apps/${project.id}/edit`}
                className="mt-3 inline-flex text-[11.5px] font-bold text-primary hover:underline"
              >
                Edit this app
              </Link>
            ) : null}
          </section>
        </div>
      </div>
    </div>
  );
}