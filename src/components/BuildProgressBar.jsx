import { cn } from '@/lib/utils';

export default function BuildProgressBar({ value = 0, status }) {
  const clamped = Math.min(100, Math.max(0, Math.round(value)));
  const running = status === 'queued' || status === 'building';
  const failed = status === 'failed';

  return (
    <div className="mt-3">
      <div className="flex items-center justify-between text-[11px] font-bold">
        <span className="text-muted-foreground">{running ? 'In progress' : failed ? 'Stopped' : 'Complete'}</span>
        <span className={cn(failed ? 'text-destructive' : 'text-primary')}>{clamped}%</span>
      </div>
      <div
        className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-muted"
        role="progressbar"
        aria-valuenow={clamped}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="Build progress"
      >
        <div
          className={cn(
            'h-full rounded-full transition-all duration-700 ease-out',
            failed ? 'bg-destructive' : 'bg-primary',
            running && 'animate-pulse-soft'
          )}
          style={{ width: `${clamped}%` }}
        />
      </div>
    </div>
  );
}