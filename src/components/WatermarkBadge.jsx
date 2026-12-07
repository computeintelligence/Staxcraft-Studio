import { cn } from '@/lib/utils';

/**
 * The Free-plan attribution. It sits over a build preview exactly where the
 * compiled app shows it: a persistent badge that never scrolls away.
 */
export default function WatermarkBadge({ tone = 'light', className }) {
  return (
    <span
      className={cn(
        'pointer-events-none inline-flex items-center rounded-full px-2.5 py-1 text-[9px] font-bold leading-none shadow-sm backdrop-blur',
        tone === 'dark' ? 'bg-black/60 text-white/85' : 'bg-white/85 text-slate-500',
        className
      )}
    >
      Built with staxcraft studio
    </span>
  );
}
