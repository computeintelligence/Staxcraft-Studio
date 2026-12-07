import { FileArchive, Github, Laptop } from 'lucide-react';
import { cn } from '@/lib/utils';

const SOURCES = [
  {
    id: 'zip',
    label: 'ZIP archive',
    hint: 'Drop a .zip of your site',
    icon: FileArchive,
  },
  {
    id: 'companion',
    label: 'Desktop companion',
    hint: 'Package it on your machine',
    icon: Laptop,
  },
  {
    id: 'github',
    label: 'GitHub repository',
    hint: 'Build a connected repo',
    icon: Github,
  },
];

export default function SourceOptions({ value, onChange, disabled }) {
  return (
    <div>
      <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-muted-foreground">Where the files come from</p>
      <div role="radiogroup" aria-label="Codebase source" className="mt-1.5 grid grid-cols-2 gap-2">
        {SOURCES.map((source) => {
          const Icon = source.icon;
          const active = value === source.id;
          return (
            <button
              key={source.id}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => onChange(source.id)}
              disabled={disabled}
              className={cn(
                'group flex items-start gap-2.5 rounded-xl border p-2.5 text-left transition',
                active
                  ? 'border-primary bg-accent shadow-[inset_0_0_0_1px_hsl(var(--primary)/0.25)]'
                  : 'border-border bg-card hover:border-primary/40 hover:bg-soft-1',
                disabled && 'opacity-60'
              )}
            >
              <span
                className={cn(
                  'grid h-8 w-8 shrink-0 place-items-center rounded-lg transition',
                  active ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground group-hover:text-primary'
                )}
              >
                <Icon className="h-4 w-4" />
              </span>
              <span className="min-w-0">
                <span className={cn('block text-[12px] font-bold', active ? 'text-primary' : 'text-foreground')}>
                  {source.label}
                </span>
                <span className="mt-0.5 block text-[10.5px] font-medium leading-snug text-muted-foreground">
                  {source.hint}
                </span>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}