import { Database, Layers, TriangleAlert } from 'lucide-react';
import { cn } from '@/lib/utils';

/**
 * Shows what a generated app actually ships: a frontend with local state, or a
 * full-stack app with a database schema, auth and edge functions.
 */
export default function StackBadge({ readiness, tone = 'dark', className = '' }) {
  const fullstack = readiness?.level === 'fullstack';
  const warn = fullstack && readiness && !readiness.ready;
  const Icon = warn ? TriangleAlert : fullstack ? Database : Layers;
  const text =
    readiness?.label || (fullstack ? 'Full-Stack (DB / Auth / Edge Ready)' : 'Frontend + Local State');

  return (
    <span
      title={
        fullstack
          ? `Full-stack: ${readiness?.tables?.length || 0} tables · ${readiness?.functions?.length || 0} edge functions`
          : 'Frontend only: data lives in the browser'
      }
      className={cn(
        'inline-flex max-w-full items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold',
        tone === 'dark'
          ? warn
            ? 'border-[#ff9d5c]/35 bg-[#ff9d5c]/10 text-[#ffc79a]'
            : fullstack
              ? 'border-[#4ade80]/30 bg-[#4ade80]/10 text-[#a7f3c9]'
              : 'border-line bg-surface-2 text-ink-2'
          : warn
            ? 'border-amber-300/50 bg-amber-50 text-amber-700'
            : fullstack
              ? 'border-emerald-300/50 bg-emerald-50 text-emerald-700'
              : 'border-line bg-glass-2 text-ink-3',
        className
      )}
    >
      <Icon className="h-3 w-3 shrink-0" aria-hidden="true" />
      <span className="truncate">{text}</span>
    </span>
  );
}
