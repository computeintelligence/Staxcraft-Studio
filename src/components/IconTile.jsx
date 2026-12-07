import { cn } from '@/lib/utils';

const SIZES = {
  sm: 'h-9 w-9 rounded-[12px] [&_svg]:h-4 [&_svg]:w-4',
  md: 'h-10 w-10 rounded-[13px] [&_svg]:h-[18px] [&_svg]:w-[18px]',
  lg: 'h-12 w-12 rounded-[16px] [&_svg]:h-[22px] [&_svg]:w-[22px]',
};

const TONES = {
  accent: 'border-primary/25 bg-gradient-to-b from-primary/15 to-primary/5 text-primary',
  ink: 'border-line bg-glass-2 text-ink',
  muted: 'border-line bg-glass text-ink-2',
  success: 'border-success/30 bg-success/10 text-success',
  warning: 'border-warning/30 bg-warning/10 text-warning',
  destructive: 'border-destructive/25 bg-destructive/10 text-destructive',
};

/** The one icon container used across the app: glass tile, accent tint, 1.7 stroke. */
export default function IconTile({ children, size = 'md', tone = 'accent', className }) {
  return (
    <span
      className={cn(
        'grid shrink-0 place-items-center border shadow-[inset_0_1px_0_rgba(255,255,255,0.4)] [&_svg]:[stroke-width:1.7]',
        SIZES[size],
        TONES[tone],
        className
      )}
    >
      {children}
    </span>
  );
}