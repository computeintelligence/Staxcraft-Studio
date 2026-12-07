import { Check } from 'lucide-react';
import NavBuilder from '@/components/wizard/NavBuilder';
import PlatformIcon from '@/components/PlatformIcon';
import PermissionsPicker from '@/components/PermissionsPicker';
import { targetsFor } from '@/lib/appTargets';
import TvBuildTarget from '@/components/tv/TvBuildTarget';
import { cn } from '@/lib/utils';

export default function StepPlatforms({ form, errors, onChange }) {
  const isDesktop = form.app_type === 'desktop';
  const platforms = targetsFor(form.app_type);

  const toggle = (key) => {
    const has = form.platforms.includes(key);
    const next = has ? form.platforms.filter((item) => item !== key) : [...form.platforms, key];
    onChange({ platforms: next });
  };

  const permissions = (
    <PermissionsPicker
      value={form.permissions}
      platforms={form.platforms}
      onChange={(next) => onChange({ permissions: next })}
    />
  );

  if (form.app_type === 'tv') {
    return (
      <div className="space-y-5">
        <TvBuildTarget />
        {permissions}
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div>
        <p className="text-[12px] font-semibold text-foreground">{isDesktop ? 'Operating systems' : 'Target platforms'}</p>
        <p className="mt-0.5 text-[11.5px] font-medium text-muted-foreground">
          {isDesktop
            ? 'Each choice becomes its own installer, built on the cloud runner.'
            : 'Choose where this app should be installable.'}
        </p>
        <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
          {platforms.map(({ key, label, file, hint, soon }) => {
            const active = form.platforms.includes(key);
            return (
              <button
                key={key}
                type="button"
                onClick={() => toggle(key)}
                aria-pressed={active}
                disabled={Boolean(soon)}
                className={cn(
                  'group flex items-center gap-3 rounded-2xl border p-3 text-left transition',
                  active
                    ? 'border-primary/50 bg-accent shadow-[0_18px_32px_-28px_hsl(var(--primary))]'
                    : 'border-border bg-card hover:border-primary/40 hover:bg-muted/40',
                  soon && 'cursor-not-allowed opacity-60 hover:border-border hover:bg-card'
                )}
              >
                <PlatformIcon platform={key} size="md" className="transition group-hover:translate-y-[-1px]" />
                <span className="min-w-0">
                  <span className="block text-[13px] font-bold text-foreground">{label}</span>
                  <span className="block truncate text-[11px] font-medium text-muted-foreground">
                    {soon ? 'Coming soon' : hint || file}
                  </span>
                </span>
                {soon ? (
                  <span className="ml-auto shrink-0 rounded-full bg-muted px-2 py-0.5 text-[9.5px] font-bold uppercase tracking-wider text-ink-2">
                    Soon
                  </span>
                ) : (
                  <span
                    className={cn(
                      'ml-auto grid h-5 w-5 shrink-0 place-items-center rounded-full border transition',
                      active ? 'border-primary bg-primary text-primary-foreground' : 'border-border text-transparent'
                    )}
                    aria-hidden="true"
                  >
                    <Check className="h-3 w-3" strokeWidth={3} />
                  </span>
                )}
              </button>
            );
          })}
        </div>
        {errors.platforms ? (
          <p className="mt-1.5 text-[11.5px] font-semibold text-destructive" role="alert">
            {errors.platforms}
          </p>
        ) : null}
      </div>

      {permissions}

      {isDesktop ? (
        <p className="rounded-xl border border-border bg-soft-2 px-3.5 py-2.5 text-[11.5px] font-medium leading-relaxed text-muted-foreground">
          The app icon becomes the installer icon and window icon on both systems. A splash screen appears while the desktop
          app starts up.
        </p>
      ) : (
        <div>
          <NavBuilder items={form.nav_items} onChange={(nav_items) => onChange({ nav_items })} />
          <p className="mt-1.5 text-[11.5px] font-medium text-muted-foreground">
            Each tab opens a page of your site — use a route such as /shop, or leave it blank for the home page.
          </p>
          {errors.nav_items ? (
            <p className="mt-1 text-[11.5px] font-semibold text-destructive" role="alert">
              {errors.nav_items}
            </p>
          ) : null}
        </div>
      )}
    </div>
  );
}