import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import moment from 'moment';
import { ArrowLeft, ChevronRight, Hammer, Loader2 } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import PlatformIcon from '@/components/PlatformIcon';
import ProgressRing from '@/components/ProgressRing';
import StatusPill from '@/components/StatusPill';
import IconTile from '@/components/IconTile';
import BuildCard from '@/components/builds/BuildCard';
import { buildProgress } from '@/lib/buildStages';
import { nativeFileLabel } from '@/lib/platformLabel';
import { cn } from '@/lib/utils';

const TABS = [
  { key: 'all', label: 'All' },
  { key: 'building', label: 'In progress' },
  { key: 'success', label: 'Ready' },
  { key: 'failed', label: 'Failed' },
];

function queryFor(tab) {
  if (tab === 'building') return { status: { $in: ['queued', 'building'] } };
  if (tab === 'success' || tab === 'failed') return { status: tab };
  return {};
}

export default function Builds() {
  const [searchParams] = useSearchParams();
  const appId = searchParams.get('app') || '';
  const [tab, setTab] = useState('all');
  const [builds, setBuilds] = useState([]);
  const [app, setApp] = useState(null);
  const [loading, setLoading] = useState(true);

  const query = { ...(appId ? { project_id: appId } : {}), ...queryFor(tab) };

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    (async () => {
      try {
        const page = await base44.entities.Build.filter(query, { sort: '-created_date', limit: 60 });
        if (!cancelled) setBuilds(page.items);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [tab, appId]);

  // The name of the app whose builds are being listed.
  useEffect(() => {
    if (!appId) {
      setApp(null);
      return undefined;
    }
    let cancelled = false;
    base44.entities.Project.get(appId)
      .then((record) => {
        if (!cancelled) setApp(record);
      })
      .catch(() => {
        if (!cancelled) setApp(null);
      });
    return () => {
      cancelled = true;
    };
  }, [appId]);

  // A build changes state in the background, so the list follows the records
  // instead of waiting for a page reload.
  useEffect(() => {
    return base44.entities.Build.subscribe(() => {
      base44.entities.Build.filter(query, { sort: '-created_date', limit: 60 })
        .then((page) => setBuilds(page.items))
        .catch(() => null);
    });
  }, [tab, appId]);

  return (
    <div className="fade-up space-y-5">
      <header>
        {appId ? (
          <Link
            to="/builds"
            className="mb-2 inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-ink-3 transition-colors hover:text-ink"
          >
            <ArrowLeft className="h-3.5 w-3.5" strokeWidth={2} />
            All builds
          </Link>
        ) : null}
        <h1 className="page-title text-[26px] text-ink sm:text-[32px]">
          {appId ? app?.app_name || 'App builds' : 'Build history'}
        </h1>
        <p className="mt-1 text-[12.5px] text-ink-2">
          {appId
            ? 'Every build of this app and its download link, newest first.'
            : 'Every compilation and its download link, newest first.'}
        </p>
      </header>

      <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Filter builds">
        {TABS.map((item) => (
          <button
            key={item.key}
            type="button"
            role="tab"
            aria-selected={tab === item.key}
            onClick={() => setTab(item.key)}
            className={cn(
              'rounded-full px-3.5 py-2 text-[11.5px] font-medium transition-all duration-200',
              tab === item.key
                ? 'ink-pill'
                : 'border border-line bg-glass-2 text-ink-2 hover:text-ink'
            )}
          >
            {item.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex min-h-[240px] items-center justify-center rounded-2xl border border-line bg-card">
          <Loader2 className="h-6 w-6 animate-spin text-primary" />
        </div>
      ) : builds.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-line bg-card px-6 py-14 text-center">
          <IconTile size="lg" className="mx-auto">
            <Hammer />
          </IconTile>
          <h2 className="mt-3 text-[15px] font-semibold text-ink">
            {appId ? 'No builds for this app yet' : 'No builds here yet'}
          </h2>
          <p className="mx-auto mt-1 max-w-sm text-[12.5px] leading-relaxed text-ink-2">
            {appId
              ? 'Open this app and press build to compile it — its progress and download link appear here.'
              : 'Open one of your apps and start a build to see its progress and download link.'}
          </p>
          <Link
            to="/apps"
            className="mt-4 inline-block rounded-full bg-primary px-4 py-2.5 text-[12.5px] font-semibold text-primary-foreground"
          >
            Go to My Apps
          </Link>
        </div>
      ) : (
        <>
          {/* Phones get tappable cards; the wide table only appears from tablet up. */}
          <div className="space-y-2 min-[900px]:hidden">
            {builds.map((build) => (
              <BuildCard key={build.id} build={build} />
            ))}
          </div>

          <div className="hidden overflow-hidden rounded-2xl border border-line bg-card shadow-[0_1px_0_rgba(255,255,255,0.5)_inset] min-[900px]:block">
          <div className="max-h-[68vh] overflow-auto">
            <table className="w-full min-w-[680px] border-collapse text-left">
              <thead className="sticky top-0 z-10 backdrop-blur-xl">
                <tr className="bg-[hsl(var(--glass2))] text-[10.5px] uppercase tracking-[0.1em] text-ink-3">
                  <th scope="col" className="px-4 py-3 font-medium">App</th>
                  <th scope="col" className="px-4 py-3 font-medium">Platform</th>
                  <th scope="col" className="px-4 py-3 font-medium">Version</th>
                  <th scope="col" className="px-4 py-3 font-medium">Status</th>
                  <th scope="col" className="px-4 py-3 font-medium">Progress</th>
                  <th scope="col" className="px-4 py-3 font-medium">Started</th>
                  <th scope="col" className="px-4 py-3">
                    <span className="sr-only">Open</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {builds.map((build) => (
                  <tr
                    key={build.id}
                    className="transition-colors hover:bg-muted"
                  >
                    <td className="px-4 py-3">
                      <Link
                        to={`/builds/${build.id}`}
                        className="text-[13px] font-semibold text-ink hover:text-primary"
                      >
                        {build.app_name || 'Untitled app'}
                      </Link>
                    </td>
                    <td className="px-4 py-3">
                      <span className="flex items-center gap-2 text-[12px] text-ink-2">
                        <PlatformIcon platform={build.platform} size="xs" />
                        {nativeFileLabel(build.platform)}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-[12px] text-ink-2">
                      {build.version_name ? `v${build.version_name}` : '—'}
                    </td>
                    <td className="px-4 py-3">
                      <StatusPill status={build.status} />
                    </td>
                    <td className="px-4 py-3">
                      <ProgressRing value={buildProgress(build)} size={30} stroke={3} />
                    </td>
                    <td className="px-4 py-3 text-[12px] text-ink-3">{moment(build.created_date).fromNow()}</td>
                    <td className="px-4 py-3 text-right">
                      <Link
                        to={`/builds/${build.id}`}
                        aria-label={`Open build for ${build.app_name || 'untitled app'}`}
                        className="inline-grid h-8 w-8 place-items-center rounded-full text-ink-3 transition-colors hover:bg-glass-2 hover:text-ink"
                      >
                        <ChevronRight className="h-4 w-4" strokeWidth={1.7} />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        </>
      )}
    </div>
  );
}