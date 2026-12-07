import moment from 'moment';
import { Download, Loader2 } from 'lucide-react';
import PlatformIcon from '@/components/PlatformIcon';
import StatusPill from '@/components/StatusPill';
import DesktopBundleDiagnostics from '@/components/desktop/DesktopBundleDiagnostics';
import { platformMeta } from '@/lib/desktopPlatforms';

export default function DesktopBuildCard({ build }) {
  const meta = platformMeta(build.platform);
  const running = build.status === 'queued' || build.status === 'building';

  return (
    <li className="rounded-2xl border border-border bg-card p-3.5">
      <div className="flex items-start gap-3">
        <PlatformIcon platform={build.platform} size="md" />

        <div className="min-w-0 flex-1">
          <p className="truncate text-[13.5px] font-bold leading-tight">{build.app_name || 'Untitled app'}</p>
          <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11.5px] font-medium text-muted-foreground">
            <span>
              {meta.label} · {meta.file}
            </span>
            <span className="text-border">•</span>
            <span>{moment(build.created_date).fromNow()}</span>
          </p>
          <p className="mt-1 truncate text-[11px] text-muted-foreground">{build.target_url}</p>
          {build.status === 'failed' && build.message ? (
            <p className="mt-1.5 text-[11px] font-semibold text-destructive">{build.message}</p>
          ) : null}
        </div>

        <div className="flex shrink-0 flex-col items-end gap-2">
          <StatusPill status={build.status} />
          {build.status === 'success' && build.artifact_url ? (
            <a
              href={build.artifact_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-2.5 py-1.5 text-[11px] font-bold text-primary-foreground transition hover:brightness-110"
            >
              <Download className="h-3 w-3" />
              Download
            </a>
          ) : running ? (
            <span className="inline-flex items-center gap-1.5 text-[10.5px] font-bold text-muted-foreground">
              <Loader2 className="h-3 w-3 animate-spin" />
              Compiling
            </span>
          ) : null}
        </div>
      </div>
      <DesktopBundleDiagnostics build={build} />
    </li>
  );
}