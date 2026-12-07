import { Bell, Camera, Check, Images, MapPin, Mic } from 'lucide-react';
import {
  PERMISSIONS,
  PERMISSIONS_NOTE,
  normalizePermissions,
  permissionSupported,
  unsupportedNote,
} from '@/lib/appPermissions';
import { cn } from '@/lib/utils';

const ICONS = { push: Bell, camera: Camera, microphone: Mic, location: MapPin, photos: Images };

/** Per-app capability switches, shown on the Platforms step of every converter. */
export default function PermissionsPicker({ value = [], platforms = [], onChange, className }) {
  const enabled = normalizePermissions(value);

  const toggle = (key) => {
    if (!permissionSupported(key, platforms)) return;
    onChange(enabled.includes(key) ? enabled.filter((item) => item !== key) : [...enabled, key]);
  };

  return (
    <div className={cn('space-y-2', className)}>
      <div>
        <p className="text-[12px] font-semibold text-foreground">App permissions</p>
        <p className="mt-0.5 text-[11.5px] font-medium text-muted-foreground">
          Choose what this app may ask for. Every app keeps its own selection.
        </p>
      </div>

      <div className="grid gap-1.5 sm:grid-cols-2">
        {PERMISSIONS.map(({ key, label, hint }) => {
          const supported = permissionSupported(key, platforms);
          const active = supported && enabled.includes(key);
          const Icon = ICONS[key] || Bell;
          return (
            <button
              key={key}
              type="button"
              onClick={() => toggle(key)}
              aria-pressed={active}
              aria-disabled={!supported}
              className={cn(
                'group flex items-center gap-2.5 rounded-xl border p-2.5 text-left transition',
                active
                  ? 'border-primary/50 bg-accent shadow-[0_18px_32px_-30px_hsl(var(--primary))]'
                  : 'border-border bg-card hover:border-primary/40 hover:bg-muted/40',
                !supported && 'cursor-not-allowed opacity-55 hover:border-border hover:bg-card'
              )}
            >
              <span
                className={cn(
                  'grid h-8 w-8 shrink-0 place-items-center rounded-lg transition',
                  active ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'
                )}
                aria-hidden="true"
              >
                <Icon className="h-4 w-4" />
              </span>
              <span className="min-w-0">
                <span className="block text-[12.5px] font-bold text-foreground">{label}</span>
                <span className="block truncate text-[11px] font-medium text-muted-foreground">
                  {supported ? hint : unsupportedNote(key, platforms)}
                </span>
              </span>
              <span
                className={cn(
                  'ml-auto grid h-5 w-5 shrink-0 place-items-center rounded-full border transition',
                  active ? 'border-primary bg-primary text-primary-foreground' : 'border-border text-transparent'
                )}
                aria-hidden="true"
              >
                <Check className="h-3 w-3" strokeWidth={3} />
              </span>
            </button>
          );
        })}
      </div>

      <p className="text-[11px] font-medium leading-relaxed text-muted-foreground">{PERMISSIONS_NOTE}</p>
    </div>
  );
}
