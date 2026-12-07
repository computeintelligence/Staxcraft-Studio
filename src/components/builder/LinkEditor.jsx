import { useEffect, useRef, useState } from 'react';
import { Check, Link2, Trash2, X } from 'lucide-react';
import { normalizeHref } from '@/lib/builderLinks';
import { cn } from '@/lib/utils';

/**
 * Link destination editor for the Design panel. Typing a page name ("visit")
 * saves as a real path ("/visit"); full URLs, mailto and anchors pass through.
 */
export default function LinkEditor({ initialValue = '', pages = [], hint, canRemove = false, onApply, onRemove, onClose }) {
  const [value, setValue] = useState(initialValue);
  const inputRef = useRef(null);

  useEffect(() => {
    inputRef.current?.focus();
    inputRef.current?.select();
  }, []);

  const preview = normalizeHref(value);

  const submit = (event) => {
    event.preventDefault();
    onApply?.(preview);
  };

  return (
    <form onSubmit={submit} className="mx-2 mb-2 mt-1 rounded-xl border border-line bg-glass-2 p-2">
      <div className="flex items-center justify-between gap-1 pb-1.5">
        <p className="flex items-center gap-1 text-[9.5px] font-bold uppercase tracking-[0.09em] text-ink-2">
          <Link2 className="h-3 w-3 text-primary" /> Link destination
        </p>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close link editor"
          className="grid h-5 w-5 place-items-center rounded-md text-ink-3 transition hover:bg-muted hover:text-ink"
        >
          <X className="h-3 w-3" />
        </button>
      </div>

      <input
        ref={inputRef}
        value={value}
        onChange={(event) => setValue(event.target.value)}
        list="builder-link-pages"
        aria-label="Link destination"
        placeholder="visit or https://example.com"
        className="w-full rounded-lg border border-line bg-surface px-2 py-1.5 text-[11.5px] text-ink outline-none transition focus:border-primary/50"
      />
      <datalist id="builder-link-pages">
        {pages.map((page) => (
          <option key={page.path || page.name} value={page.path}>
            {page.name}
          </option>
        ))}
      </datalist>

      <p className="mt-1 text-[10px] leading-snug text-ink-3">
        {hint || 'Type a page name to link inside this site.'}{' '}
        {preview ? <span className="font-mono text-ink-2">{preview}</span> : null}
      </p>

      <div className="mt-1.5 flex items-center gap-1">
        <button
          type="submit"
          className={cn(
            'inline-flex items-center gap-1 rounded-lg bg-primary px-2 py-1 text-[10.5px] font-bold text-primary-foreground transition hover:brightness-110'
          )}
        >
          <Check className="h-3 w-3" /> Apply
        </button>
        {canRemove ? (
          <button
            type="button"
            onClick={() => onRemove?.()}
            className="inline-flex items-center gap-1 rounded-lg border border-line px-2 py-1 text-[10.5px] font-bold text-ink-2 transition hover:bg-muted hover:text-ink"
          >
            <Trash2 className="h-3 w-3" /> Remove
          </button>
        ) : null}
      </div>
    </form>
  );
}
