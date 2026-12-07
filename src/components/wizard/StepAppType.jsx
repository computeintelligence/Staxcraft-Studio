import { Check } from 'lucide-react';
import PlatformIcon from '@/components/PlatformIcon';
import { APP_TYPES } from '@/lib/appTargets';
import { cn } from '@/lib/utils';

const FAMILY = {
  mobile: ['android', 'ios'],
  desktop: ['windows', 'macos'],
  tv: ['android_tv'],
};

export default function StepAppType({ form, errors, onChange }) {
  return (
    <div className="space-y-3">
      <div>
        <p className="text-[12px] font-semibold text-foreground">What are you building?</p>
        <p className="mt-0.5 text-[11.5px] font-medium text-muted-foreground">
          Pick one — the platform choices and build pipeline follow from it.
        </p>
      </div>

      <div className="grid gap-2.5 sm:grid-cols-2">
        {APP_TYPES.map(({ key, label, hint }) => {
          const active = form.app_type === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => onChange(key)}
              aria-pressed={active}
              className={cn(
                'group relative overflow-hidden rounded-2xl border p-4 text-left transition',
                active
                  ? 'border-primary/50 bg-accent shadow-[0_20px_38px_-30px_hsl(var(--primary))]'
                  : 'border-border bg-card hover:border-primary/40 hover:bg-muted/40'
              )}
            >
              <span className="pointer-events-none absolute -right-10 -top-12 h-24 w-24 rounded-full bg-primary/10 blur-2xl" />
              <span className="relative flex items-start justify-between gap-2">
                <span className="flex -space-x-2">
                  {FAMILY[key].map((platform) => (
                    <PlatformIcon
                      key={platform}
                      platform={platform}
                      size="md"
                      className="transition group-hover:translate-y-[-1px]"
                    />
                  ))}
                </span>
                <span
                  className={cn(
                    'grid h-5 w-5 shrink-0 place-items-center rounded-full border transition',
                    active ? 'border-primary bg-primary text-primary-foreground' : 'border-border text-transparent'
                  )}
                >
                  <Check className="h-3 w-3" strokeWidth={3} />
                </span>
              </span>
              <span className="relative mt-3 block text-[13.5px] font-bold text-foreground">{label}</span>
              <span className="relative mt-0.5 block text-[11.5px] font-medium leading-relaxed text-muted-foreground">
                {hint}
              </span>
            </button>
          );
        })}
      </div>

      {errors.app_type ? (
        <p className="text-[11.5px] font-semibold text-destructive" role="alert">
          {errors.app_type}
        </p>
      ) : null}
    </div>
  );
}