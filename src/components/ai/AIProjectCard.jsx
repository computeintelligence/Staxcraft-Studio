import { useState } from 'react';
import { Link } from 'react-router-dom';
import { formatDistanceToNow } from 'date-fns';
import { ArrowUpRight, FileCode2, Trash2 } from 'lucide-react';
import StackBadge from '@/components/ai/StackBadge';
import { cn } from '@/lib/utils';

export default function AIProjectCard({ project, onDelete }) {
  const [confirming, setConfirming] = useState(false);
  const fileCount = Object.keys(project.files || {}).length;
  const updated = project.updated_date || project.created_date;
  const readiness =
    project.readiness?.level
      ? project.readiness
      : { level: project.stack === 'fullstack' ? 'fullstack' : 'static', ready: true };

  return (
    <div className="group relative overflow-hidden rounded-[20px] border border-line bg-card p-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-[0_18px_40px_-24px_rgba(60,45,150,0.35)]">
      <Link to={`/ai/${project.id}`} className="block">
        <div className="flex items-start justify-between gap-2">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-[linear-gradient(140deg,#8f7dff,#5b46e8)] text-ink">
            <FileCode2 className="h-4 w-4" />
          </span>
          <ArrowUpRight className="h-4 w-4 text-ink-3 opacity-0 transition-opacity group-hover:opacity-100" />
        </div>
        <h3 className="mt-3 truncate text-[13.5px] font-semibold tracking-[-0.01em] text-ink">{project.name}</h3>
        <p className="mt-1 line-clamp-2 min-h-[32px] text-[11.5px] leading-relaxed text-ink-3">
          {project.prompt || 'Built with AI'}
        </p>
        {fileCount > 0 ? <StackBadge readiness={readiness} tone="light" className="mt-2.5" /> : null}
        <p className="mt-2 text-[10.5px] text-ink-3">
          {fileCount} file{fileCount === 1 ? '' : 's'}
          {updated ? ` · ${formatDistanceToNow(new Date(updated), { addSuffix: true })}` : ''}
        </p>
      </Link>

      <button
        type="button"
        onClick={() => (confirming ? onDelete(project) : setConfirming(true))}
        onBlur={() => setConfirming(false)}
        aria-label={confirming ? 'Confirm delete' : 'Delete app'}
        className={cn(
          'absolute bottom-3 right-3 inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[10.5px] font-semibold transition-colors',
          confirming ? 'bg-destructive/10 text-destructive' : 'text-ink-3 opacity-0 hover:text-destructive group-hover:opacity-100'
        )}
      >
        <Trash2 className="h-3 w-3" />
        {confirming ? 'Delete' : ''}
      </button>
    </div>
  );
}
