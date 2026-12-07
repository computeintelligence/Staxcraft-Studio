import { Download } from 'lucide-react';
import StatusPill from '@/components/StatusPill';
import { PLATFORM_LABELS } from '@/lib/codebasePlatforms';

export default function ZipBuildProgress({ builds, projectId }) {
  if (!builds.length) return null;

  return (
    <section className="rounded-2xl border border-border bg-card p-5">
      <div className="flex items-center justify-between">
        <h2 className="text-[13.5px] font-bold">Compilation progress</h2>
        <span className="text-[10.5px] font-semibold uppercase tracking-wide text-muted-foreground">
          {builds.filter((build) => build.status === 'success').length}/{builds.length} ready
        </span>
      </div>

      <ul className="mt-3 space-y-2">
        {builds.map((build) => (
          <li
            key={build.id}
            className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-soft-1 px-3 py-2.5"
          >
            <div className="min-w-0">
              <p className="text-[12px] font-bold">
                {PLATFORM_LABELS[build.platform] || build.platform}
                <span className="ml-1.5 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
                  {build.platform === 'android_tv' ? 'tv' : build.kind === 'mobile' ? 'mobile' : 'desktop'}
                </span>
              </p>
              {build.message ? (
                <p className="mt-0.5 line-clamp-2 text-[11px] font-medium text-muted-foreground">{build.message}</p>
              ) : null}
            </div>

            <div className="flex items-center gap-2">
              <StatusPill status={build.status} />
              {build.artifact_url ? (
                <a
                  href={build.artifact_url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 rounded-lg bg-primary px-2.5 py-1.5 text-[11px] font-bold text-primary-foreground"
                >
                  <Download className="h-3 w-3" />
                  Download
                </a>
              ) : null}
            </div>
          </li>
        ))}
      </ul>

      {projectId ? (
        <p className="mt-3 text-[10.5px] font-medium text-muted-foreground">
          You can leave this page — the compilers keep running and the links appear under recent builds.
        </p>
      ) : null}
    </section>
  );
}