import { cn } from '@/lib/utils';

export default function PlatformButton({ platform, active, onToggle, disabled }) {
  const locked = Boolean(platform.soon);
  return (
    <button type="button" aria-pressed={active} onClick={() => onToggle(platform.id)} disabled={disabled || locked}
      className={cn(
        'flex items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left text-[11.5px] font-bold transition',
        active ? 'border-primary bg-accent text-primary' : 'border-border bg-card text-muted-foreground hover:bg-muted',
        (disabled || locked) && 'cursor-not-allowed opacity-60'
      )}>
      <span>{platform.label}</span>
      <span className="text-[10px] font-semibold uppercase tracking-wide opacity-70">
        {locked ? 'Coming soon' : platform.extension}
      </span>
    </button>
  );
}