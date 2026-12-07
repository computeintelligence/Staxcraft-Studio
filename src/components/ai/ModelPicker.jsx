import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';
import { AI_MODEL_CHOICES, aiModelLabel } from '@/lib/aiModels';
import { cn } from '@/lib/utils';

/**
 * The studio's model picker. Models the account cannot run stay visible with
 * the reason, so the list matches the product's model line-up instead of
 * silently dropping entries.
 */
export default function ModelPicker({ value, onChange, disabled = false }) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const close = (event) => {
      if (rootRef.current && !rootRef.current.contains(event.target)) setOpen(false);
    };
    const escape = (event) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('mousedown', close);
      document.removeEventListener('keydown', escape);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((current) => !current)}
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        className="inline-flex max-w-full items-center gap-1 rounded-full border border-line bg-surface-2 px-2.5 py-1 text-[10.5px] font-semibold text-ink-2 transition-colors hover:border-ink-3 hover:text-ink disabled:opacity-50"
      >
        <span className="text-ink-3">Model</span>
        <span className="truncate text-ink">{aiModelLabel(value)}</span>
        <ChevronDown className={cn('h-3 w-3 shrink-0 transition-transform', open && 'rotate-180')} />
      </button>

      {open ? (
        <div
          role="listbox"
          aria-label="Model"
          className="absolute bottom-full left-0 z-30 mb-1.5 w-64 overflow-hidden rounded-xl border border-line bg-surface shadow-2xl shadow-black/10"
        >
          <p className="border-b border-line px-3 py-2 text-[10px] font-semibold uppercase tracking-[0.12em] text-ink-3">
            Model
          </p>
          <ul className="max-h-64 overflow-y-auto py-1">
            {AI_MODEL_CHOICES.map((choice) => {
              const active = choice.id === value;
              return (
                <li key={choice.id}>
                  <button
                    type="button"
                    role="option"
                    aria-selected={active}
                    disabled={!choice.selectable}
                    onClick={() => {
                      onChange(choice.id);
                      setOpen(false);
                    }}
                    className={cn(
                      'flex w-full items-start gap-2 px-3 py-2 text-left transition-colors',
                      choice.selectable ? 'hover:bg-surface-2' : 'cursor-not-allowed opacity-45'
                    )}
                  >
                    <span className="mt-0.5 grid h-3.5 w-3.5 shrink-0 place-items-center">
                      {active ? <Check className="h-3.5 w-3.5 text-primary" /> : null}
                    </span>
                    <span className="min-w-0">
                      <span className={cn('block text-[12px] font-medium', active ? 'text-ink' : 'text-ink-2')}>
                        {choice.label}
                      </span>
                      <span className="block text-[10.5px] text-ink-3">{choice.note}</span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
