import { cn } from '@/lib/utils';

/**
 * One status pill for the whole app: a tinted capsule with a small engraved
 * glyph, tinted by meaning rather than by raw colour.
 */
const STATUS_MAP = {
  idle: {
    label: 'Not built',
    classes: 'border-line bg-glass-2 text-ink-3',
    glyph: 'hollow',
  },
  queued: {
    label: 'Queued',
    classes: 'border-line bg-glass-2 text-ink-2',
    glyph: 'hollow',
  },
  building: {
    label: 'Building',
    classes: 'border-primary/25 bg-primary/[0.08] text-primary',
    glyph: 'spin',
  },
  success: {
    label: 'Ready',
    classes: '',
    glyph: null,
  },
  failed: {
    label: 'Failed',
    classes: 'border-destructive/25 bg-destructive/[0.07] text-destructive',
    glyph: 'cross',
  },
};

function StatusGlyph({ kind }) {
  const base = 'h-[13px] w-[13px] shrink-0';

  if (kind === 'cross') {
    return (
      <svg viewBox="0 0 14 14" className={base} aria-hidden="true">
        <circle cx="7" cy="7" r="6.1" fill="currentColor" fillOpacity="0.16" />
        <path
          d="M5 5l4 4M9 5l-4 4"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  if (kind === 'spin') {
    return (
      <svg viewBox="0 0 14 14" className={cn(base, 'animate-spin [animation-duration:1.8s]')} aria-hidden="true">
        <circle cx="7" cy="7" r="5.1" fill="none" stroke="currentColor" strokeOpacity="0.22" strokeWidth="1.7" />
        <path
          d="M7 1.9a5.1 5.1 0 0 1 5.1 5.1"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 14 14" className={base} aria-hidden="true">
      <circle cx="7" cy="7" r="5.1" fill="none" stroke="currentColor" strokeOpacity="0.38" strokeWidth="1.6" />
      <circle cx="7" cy="7" r="1.5" fill="currentColor" fillOpacity="0.7" />
    </svg>
  );
}

export default function StatusPill({ status, label, prefix, className }) {
  // Project roll-ups store "completed"; build records store "success".
  const config = STATUS_MAP[status === 'completed' ? 'success' : status] ?? STATUS_MAP.queued;

  // Ready is plain type: no capsule, no dot — just the word.
  if (status === 'success' || status === 'completed') {
    return (
      <span
        className={cn(
          'inline-flex items-center gap-1.5 whitespace-nowrap text-[9.5px] font-semibold uppercase leading-none tracking-[0.13em] text-ink-2',
          className
        )}
      >
        {prefix ? <span className="opacity-65">{prefix}</span> : null}
        {label || config.label}
      </span>
    );
  }

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2 py-[4px] text-[9.5px] font-semibold uppercase leading-none tracking-[0.13em] shadow-[inset_0_1px_0_rgba(255,255,255,0.4)]',
        config.classes,
        className
      )}
    >
      {config.glyph ? <StatusGlyph kind={config.glyph} /> : null}
      {prefix ? <span className="opacity-65">{prefix}</span> : null}
      {label || config.label}
    </span>
  );
}

export { STATUS_MAP };
