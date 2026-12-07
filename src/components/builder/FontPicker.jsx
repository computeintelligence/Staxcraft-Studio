import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, ChevronDown, Search, Sparkles } from 'lucide-react';
import { FONT_GROUPS, ensureFontStylesheet, fontStack } from '@/lib/builderFonts';
import { cn } from '@/lib/utils';

/**
 * Font family picker for the Design panel. It only renders when the selection
 * holds text (see BuilderCanvas), and lists every family in the catalogue —
 * the premium set first — with each name drawn in its own typeface.
 */
export default function FontPicker({ value, onSelect }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const rootRef = useRef(null);

  // The panel previews every family, so the app document needs the stylesheet.
  useEffect(() => {
    ensureFontStylesheet(document);
  }, []);

  useEffect(() => {
    if (!open) return undefined;
    const onPointerDown = (event) => {
      if (!rootRef.current?.contains(event.target)) setOpen(false);
    };
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onPointerDown, true);
    document.addEventListener('keydown', onKeyDown, true);
    return () => {
      document.removeEventListener('mousedown', onPointerDown, true);
      document.removeEventListener('keydown', onKeyDown, true);
    };
  }, [open]);

  const groups = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return FONT_GROUPS;
    return FONT_GROUPS.map((group) => ({
      ...group,
      fonts: group.fonts.filter((entry) => entry.name.toLowerCase().includes(needle)),
    })).filter((group) => group.fonts.length);
  }, [query]);

  const current = value || null;

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((open) => !open)}
        aria-expanded={open}
        aria-label="Font family"
        className="flex w-full items-center justify-between gap-2 rounded-lg border border-line bg-glass-2 px-2.5 py-1.5 text-left transition hover:bg-muted"
      >
        <span
          className={cn('min-w-0 flex-1 truncate text-[12px]', current ? 'text-ink' : 'text-ink-3')}
          style={current ? { fontFamily: fontStack(current) } : undefined}
        >
          {current ? current.name : 'Default font'}
        </span>
        <ChevronDown
          className={cn('h-3 w-3 shrink-0 text-ink-3 transition', open && 'rotate-180')}
          strokeWidth={2}
        />
      </button>

      {open ? (
        <div className="absolute inset-x-0 top-[calc(100%+4px)] z-40 overflow-hidden rounded-xl border border-line bg-surface shadow-[0_24px_50px_-24px_rgba(20,15,60,0.5)]">
          <div className="flex items-center gap-1.5 border-b border-line px-2 py-1.5">
            <Search className="h-3 w-3 shrink-0 text-ink-3" />
            <input
              autoFocus
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search fonts"
              aria-label="Search fonts"
              className="w-full bg-transparent text-[11px] text-ink outline-none placeholder:text-ink-3"
            />
          </div>

          <div className="slim-scroll max-h-[272px] overflow-y-auto py-1">
            {groups.map((group) => (
              <div key={group.id}>
                <p className="flex items-center gap-1 px-2.5 pb-1 pt-1.5 text-[9px] font-bold uppercase tracking-[0.1em] text-ink-3">
                  {group.premium ? <Sparkles className="h-2.5 w-2.5 text-primary" /> : null}
                  {group.label}
                </p>
                {group.fonts.map((entry) => {
                  const active = current?.name === entry.name;
                  return (
                    <button
                      key={entry.name}
                      type="button"
                      onClick={() => {
                        onSelect(entry);
                        setOpen(false);
                        setQuery('');
                      }}
                      className={cn(
                        'flex w-full items-center justify-between gap-2 px-2.5 py-1.5 text-left transition',
                        active ? 'bg-primary/[0.08] text-primary' : 'text-ink hover:bg-muted'
                      )}
                    >
                      <span className="truncate text-[12.5px]" style={{ fontFamily: fontStack(entry) }}>
                        {entry.name}
                      </span>
                      {active ? <Check className="h-3 w-3 shrink-0" strokeWidth={2.4} /> : null}
                    </button>
                  );
                })}
              </div>
            ))}
            {!groups.length ? (
              <p className="px-2.5 py-3 text-[11px] text-ink-3">No fonts match “{query.trim()}”.</p>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}
