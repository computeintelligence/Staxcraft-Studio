import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import PlatformIcon from '@/components/PlatformIcon';
import ProgressRing from '@/components/ProgressRing';
import StatusPill from '@/components/StatusPill';
import { nativeFileLabel } from '@/lib/platformLabel';

export default function BuildRow({ build }) {
  return (
    <Link
      to={`/builds/${build.id}`}
      className="flex items-center gap-3 rounded-2xl border border-border bg-card px-3.5 py-3 transition hover:border-primary/30 hover:bg-muted/40 sm:gap-4 sm:px-4"
    >
      <PlatformIcon platform={build.platform} />
      <div className="min-w-0 flex-1">
        <p className="truncate text-[13.5px] font-bold leading-tight">{build.appName}</p>
        <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11.5px] font-medium text-muted-foreground">
          <span className="capitalize">{nativeFileLabel(build.platform)}</span>
          {build.version ? (
            <>
              <span className="text-border">•</span>
              <span>{build.version}</span>
            </>
          ) : null}
          <span className="text-border">•</span>
          <span>{build.time}</span>
        </p>
      </div>
      <StatusPill status={build.status} className="hidden sm:inline-flex" />
      <ProgressRing value={build.progress} size={34} stroke={3} className="shrink-0" />
      <ChevronRight className="hidden h-4 w-4 shrink-0 text-muted-foreground sm:block" />
    </Link>
  );
}