import { Check, Loader2, X } from 'lucide-react';
import { describeBuild } from '@/lib/buildStages';
import { cn } from '@/lib/utils';

function StatusIcon({ status }) {
  if (status === 'success') {
    return (
      <span className="grid h-6 w-6 place-items-center rounded-full bg-success text-white">
        <Check className="h-3.5 w-3.5" strokeWidth={3} />
      </span>
    );
  }
  if (status === 'failed') {
    return (
      <span className="grid h-6 w-6 place-items-center rounded-full bg-destructive text-destructive-foreground">
        <X className="h-3.5 w-3.5" strokeWidth={3} />
      </span>
    );
  }
  if (status === 'running') {
    return (
      <span className="grid h-6 w-6 place-items-center rounded-full bg-accent text-primary">
        <Loader2 className="h-3.5 w-3.5 animate-spin" />
      </span>
    );
  }
  return <span className="grid h-6 w-6 place-items-center rounded-full border-2 border-border" />;
}

export default function BuildSteps({ build }) {
  const { stages } = describeBuild(build);

  return (
    <ol className="space-y-0" aria-live="polite">
      {stages.map((stage, index) => (
        <li key={stage.index} className="flex gap-3">
          <div className="flex flex-col items-center">
            <StatusIcon status={stage.status} />
            {index < stages.length - 1 ? (
              <span
                className={cn('my-1 w-px flex-1', stage.status === 'success' ? 'bg-success/40' : 'bg-border')}
                aria-hidden="true"
              />
            ) : null}
          </div>
          <div className={cn('min-w-0 pb-5', index === stages.length - 1 && 'pb-0')}>
            <p
              className={cn(
                'text-[12.5px] font-bold leading-snug',
                stage.status === 'pending' && 'text-muted-foreground'
              )}
            >
              {index + 1}. {stage.name}
            </p>
            <p className="mt-0.5 text-[11.5px] leading-snug text-muted-foreground">
              {stage.message || stage.detail}
            </p>
          </div>
        </li>
      ))}
    </ol>
  );
}