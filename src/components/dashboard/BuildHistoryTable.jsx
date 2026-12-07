import { Link } from 'react-router-dom';
import { ArrowUpRight, Loader2 } from 'lucide-react';
import StatusPill from '@/components/StatusPill';
import PlatformIcon from '@/components/PlatformIcon';

const GRID = 'grid grid-cols-[minmax(0,1fr)_56px_84px_62px] items-center gap-2';

export default function BuildHistoryTable({ rows, loading }) {
  return (
    <section className="rounded-[20px] border border-surface-line bg-surface p-5">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-[17px] font-semibold tracking-[-0.01em] text-ink">Build history</h2>
        <Link
          to="/builds"
          className="inline-flex items-center gap-1 text-[11.5px] font-semibold text-primary hover:underline"
        >
          View all
          <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.8} />
        </Link>
      </div>

      {loading ? (
        <div className="flex min-h-[150px] items-center justify-center">
          <Loader2 className="h-5 w-5 animate-spin text-primary" />
        </div>
      ) : rows.length === 0 ? (
        <div className="mt-4 rounded-[14px] border border-dashed border-surface-line px-4 py-8 text-center">
          <p className="text-[12.5px] font-semibold text-ink">No builds yet</p>
          <p className="mx-auto mt-1 max-w-xs text-[11.5px] leading-relaxed text-ink-2">
            Open an app in My Apps and press build to compile it.
          </p>
          <Link
            to="/apps"
            className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-primary px-3.5 py-1.5 text-[11.5px] font-semibold text-white"
          >
            Go to My Apps
          </Link>
        </div>
      ) : (
        <div className="mt-4 overflow-hidden rounded-[14px] border border-surface-line">
          <div className={`${GRID} bg-surface-2 px-3.5 py-2 text-[9.5px] font-semibold uppercase tracking-[0.12em] text-ink-3`}>
            <span>App</span>
            <span>Date</span>
            <span>Status</span>
            <span className="text-right">Target</span>
          </div>
          {rows.map((row) => (
            <Link
              key={row.id}
              to={`/builds/${row.id}`}
              className={`${GRID} border-t border-surface-line px-3.5 py-2.5 transition-colors hover:bg-surface-2`}
            >
              <span className="flex min-w-0 items-center gap-2">
                <PlatformIcon platform={row.platform} size="xs" />
                <span className="truncate text-[11.5px] font-medium text-ink">{row.appName}</span>
              </span>
              <span className="text-[11px] text-ink-3">{row.date}</span>
              <span className="min-w-0">
                <StatusPill status={row.status} />
              </span>
              <span className="truncate text-right text-[11px] text-ink-2">{row.target}</span>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
