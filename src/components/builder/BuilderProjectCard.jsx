import { useState } from 'react';
import { Link } from 'react-router-dom';
import moment from 'moment';
import { Blocks, Heart, Pencil, Trash2, ArrowUpRight } from 'lucide-react';
import PagePreview from '@/components/builder/PagePreview';
import { pagesFromProject } from '@/lib/builderPages';
import { cn } from '@/lib/utils';

/**
 * A project card laid out like a property listing: a full-bleed shot of the app
 * with its status badge and a favourite toggle over it, then the name, address
 * and hire meta, closed by a three-column spec footer. The edit, open and
 * delete actions sit in a bar over the shot that appears on hover or focus.
 */

function Stat({ value, label }) {
  return (
    <li className="min-w-0">
      <b className="block truncate text-[15px] font-bold leading-tight text-ink">{value}</b>
      <span className="mt-1 block truncate text-[9.5px] font-semibold uppercase tracking-[0.14em] text-ink-3">
        {label}
      </span>
    </li>
  );
}

export default function BuilderProjectCard({ project, onDelete }) {
  const [saved, setSaved] = useState(false);
  const live = Boolean(project.published_url);
  const pages = pagesFromProject(project);
  const mobile = project.mobile_build_status === 'completed' ? 'Ready' : 'Not built';
  const desktop = project.desktop_build_status === 'completed' ? 'Ready' : 'Not built';

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-[16px] bg-surface shadow-[0_12px_30px_-20px_rgba(18,22,40,0.45)] ring-1 ring-surface-line transition duration-300 hover:-translate-y-1 hover:shadow-[0_24px_46px_-24px_rgba(18,22,40,0.42)]">
      {/* shot */}
      <div className="relative aspect-[4/3] overflow-hidden bg-muted">
        {project.compiled_html ? (
          <span className="block h-full w-full transition duration-700 group-hover:scale-[1.02]">
            <PagePreview html={project.compiled_html} css={project.compiled_css} title={project.app_name || 'App preview'} />
          </span>
        ) : (
          <span className="grid h-full w-full place-items-center text-ink-3">
            <Blocks className="h-6 w-6" />
          </span>
        )}

        <span
          className={cn(
            'absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-bold tracking-[0.01em]',
            live ? 'bg-success text-white' : 'bg-white/92 text-ink-2 shadow-[0_4px_12px_-6px_rgba(18,22,40,0.5)]'
          )}
        >
          {live ? <span className="h-1.5 w-1.5 rounded-full bg-white" /> : null}
          {live ? 'Live' : 'Draft'}
        </span>

        <button
          type="button"
          onClick={() => setSaved((previous) => !previous)}
          aria-pressed={saved}
          aria-label={saved ? `Remove ${project.app_name} from saved` : `Save ${project.app_name}`}
          className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full bg-white text-[#E11D48] shadow-[0_6px_16px_-8px_rgba(18,22,40,0.6)] transition hover:scale-105"
        >
          <Heart className={cn('h-4 w-4', saved && 'fill-current')} />
        </button>

        <div className="pointer-events-none absolute inset-x-3 bottom-3 flex items-center justify-center gap-1.5 opacity-0 transition duration-300 group-hover:pointer-events-auto group-hover:opacity-100 focus-within:pointer-events-auto focus-within:opacity-100">
          <Link
            to={`/builder/${project.id}`}
            className="ink-pill inline-flex items-center gap-1.5 px-3.5 py-1.5 text-[11px] font-bold"
          >
            <Pencil className="h-3 w-3" /> Edit design
          </Link>
          {project.published_url ? (
            <a
              href={project.published_url}
              target="_blank"
              rel="noreferrer"
              aria-label="Open published site"
              className="grid h-8 w-8 place-items-center rounded-full bg-white text-ink-2 shadow-[0_6px_16px_-8px_rgba(18,22,40,0.6)] transition hover:text-ink"
            >
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          ) : null}
          <button
            type="button"
            onClick={() => onDelete(project)}
            aria-label={`Delete ${project.app_name}`}
            className="grid h-8 w-8 place-items-center rounded-full bg-white text-ink-2 shadow-[0_6px_16px_-8px_rgba(18,22,40,0.6)] transition hover:text-destructive"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* details */}
      <div className="flex flex-1 flex-col px-4 pb-4 pt-3.5">
        <Link
          to={`/builder/${project.id}`}
          className="truncate text-[19px] font-bold leading-tight tracking-[-0.015em] text-ink"
        >
          {project.app_name || 'Untitled app'}
        </Link>
        <p className="mt-1 truncate text-[13px] font-medium text-ink-2">/site/{project.slug}</p>
        <p className="mt-0.5 truncate text-[11.5px] text-ink-3">
          {pages.length} {pages.length === 1 ? 'page' : 'pages'}
          {' · '}
          {project.updated_at ? `Updated ${moment(project.updated_at).fromNow()}` : 'Not saved yet'}
        </p>

        <ul className="mt-3 grid grid-cols-3 gap-2 border-t border-surface-line pt-3">
          <Stat value={pages.length} label="Pages" />
          <Stat value={mobile} label="Mobile" />
          <Stat value={desktop} label="Desktop" />
        </ul>
      </div>
    </article>
  );
}
