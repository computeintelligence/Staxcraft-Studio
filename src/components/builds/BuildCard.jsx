import { Link } from 'react-router-dom';
import moment from 'moment';
import { ChevronRight } from 'lucide-react';
import PlatformIcon from '@/components/PlatformIcon';
import ProgressRing from '@/components/ProgressRing';
import StatusPill from '@/components/StatusPill';
import { buildProgress } from '@/lib/buildStages';
import { nativeFileLabel } from '@/lib/platformLabel';

/**
 * Phone-sized build row: the table's columns don't fit a narrow screen, so each
 * build becomes a tappable card that opens its own detail page.
 */
export default function BuildCard({ build }) {
  return (
    <Link
      to={`/builds/${build.id}`}
      className="flex items-center gap-3 rounded-2xl border border-line bg-card px-3.5 py-3 transition-colors active:bg-muted"
    >
      <ProgressRing value={buildProgress(build)} size={34} stroke={3} />

      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-2">
          <span className="truncate text-[13.5px] font-semibold text-ink">
            {build.app_name || 'Untitled app'}
          </span>
          <StatusPill status={build.status} />
        </span>
        <span className="mt-1 flex items-center gap-1.5 overflow-hidden whitespace-nowrap text-[11px] text-ink-3">
          <PlatformIcon platform={build.platform} size="xs" />
          <span className="truncate">{nativeFileLabel(build.platform)}</span>
          <span aria-hidden="true">·</span>
          <span className="truncate">{build.version_name ? `v${build.version_name}` : 'no version'}</span>
          <span aria-hidden="true">·</span>
          <span className="shrink-0">{moment(build.created_date).fromNow()}</span>
        </span>
      </span>

      <ChevronRight className="h-4 w-4 shrink-0 text-ink-3" strokeWidth={1.8} />
    </Link>
  );
}
