import { Database, Download } from 'lucide-react';
import moment from 'moment';
import { PLATFORM_LABELS } from '@/lib/codebasePlatforms';
import StatusPill from '@/components/StatusPill';

export default function CodebaseProjectCard({ project }) {
  const isTv = (project.platforms || []).includes('android_tv');
  const artifacts = Object.entries(project.build_artifacts || {}).filter(([, url]) => Boolean(url));
  const initial = String(project.app_name || 'A').trim().charAt(0).toUpperCase() || 'A';

  return (
    <li className="group rounded-[24px] border border-line bg-glass p-4 shadow-[0_1px_0_rgba(255,255,255,0.55)_inset] backdrop-blur-[18px] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_1px_0_rgba(255,255,255,0.65)_inset,0_22px_44px_-28px_rgba(70,60,140,0.5)]">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-[13px] border border-primary/25 bg-gradient-to-b from-primary/15 to-primary/5 text-[14px] font-bold text-primary shadow-[inset_0_1px_0_rgba(255,255,255,0.4)]">
            {initial}
          </span>
          <div className="min-w-0">
            <p className="truncate text-[14px] font-semibold tracking-[-0.01em]">{project.app_name}</p>
            <p className="mt-0.5 text-[11px] font-medium text-ink-3">
              Offline bundle · {project.created_date ? moment(project.created_date).fromNow() : 'just now'}
            </p>
            {project.supabase_url ? (
              <span className="mt-1.5 inline-flex items-center gap-1 rounded-full border border-line bg-glass-2 px-2 py-0.5 text-[10px] font-semibold text-ink-2">
                <Database className="h-2.5 w-2.5 text-primary" strokeWidth={1.9} />
                Supabase connected
              </span>
            ) : null}
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {isTv ? (
            <StatusPill status={project.mobile_build_status} prefix="Android TV" />
          ) : (
            <>
              <StatusPill status={project.mobile_build_status} prefix="Mobile" />
              <StatusPill status={project.desktop_build_status} prefix="Desktop" />
            </>
          )}
        </div>
      </div>

      {artifacts.length > 0 ? (
        <div className="mt-3.5 flex flex-wrap items-center gap-1.5 border-t border-line pt-3">
          {artifacts.map(([platform, url]) => (
            <a
              key={platform}
              href={url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-line bg-glass-2 px-3 py-1.5 text-[11px] font-semibold text-ink transition-all duration-200 hover:-translate-y-px hover:border-primary/35 hover:text-primary"
            >
              <Download className="h-3 w-3 text-primary" strokeWidth={1.9} />
              {PLATFORM_LABELS[platform] || platform}
            </a>
          ))}
        </div>
      ) : null}
    </li>
  );
}