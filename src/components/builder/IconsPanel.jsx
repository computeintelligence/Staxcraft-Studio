import { useMemo, useState } from 'react';
import { Search, Shapes } from 'lucide-react';
import { BUILDER_ICONS, ICON_GROUPS } from '@/lib/builderIcons';
import { cn } from '@/lib/utils';

const SIZES = [16, 24, 32, 48];

/**
 * React-owned icon library for the canvas.
 *
 * Icons are stored as raw SVG markup, so a click drops a real inline SVG onto
 * the page — it inherits the surrounding text colour and keeps its shape on the
 * published site and inside a compiled build.
 */
export default function IconsPanel({ editor, onAdded }) {
  const [query, setQuery] = useState('');
  const [group, setGroup] = useState('All');
  const [size, setSize] = useState(24);

  const icons = useMemo(() => {
    const term = query.trim().toLowerCase();
    return BUILDER_ICONS.filter((icon) => {
      if (group !== 'All' && icon.group !== group) return false;
      if (!term) return true;
      return `${icon.label} ${icon.name} ${icon.group}`.toLowerCase().includes(term);
    });
  }, [group, query]);

  const add = (icon) => {
    if (!editor) return;
    const markup = `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="${icon.label}">${icon.body}</svg>`;
    const wrapper = editor.getWrapper();
    const selected = editor.getSelected();
    const parent = selected && selected !== wrapper ? selected.parent() || wrapper : wrapper;
    const at = selected && selected !== wrapper ? selected.index() + 1 : parent.components().length;
    const added = parent.append(markup, { at });
    const component = added?.at?.(0);
    if (component) editor.select(component);
    onAdded?.();
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="shrink-0 space-y-2 px-3 pb-2">
        <div className="flex items-center gap-2 rounded-xl border border-line bg-glass-2 px-2.5 py-1.5">
          <Search className="h-3.5 w-3.5 shrink-0 text-ink-3" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={`Search ${BUILDER_ICONS.length} icons`}
            aria-label="Search icons"
            className="min-w-0 flex-1 bg-transparent text-[12px] text-ink outline-none placeholder:text-ink-3"
          />
          {query ? (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="text-[10px] font-semibold text-ink-3 hover:text-ink"
            >
              Clear
            </button>
          ) : null}
        </div>

        <div className="flex items-center gap-1.5">
          <span className="text-[9px] font-bold uppercase tracking-[0.12em] text-ink-3">Size</span>
          <div className="flex items-center gap-0.5 rounded-lg border border-line bg-glass-2 p-0.5">
            {SIZES.map((value) => (
              <button
                key={value}
                type="button"
                onClick={() => setSize(value)}
                aria-pressed={size === value}
                title={`${value}px icons`}
                className={cn(
                  'rounded-md px-1.5 py-0.5 text-[9.5px] font-bold transition',
                  size === value ? 'bg-primary/12 text-primary' : 'text-ink-3 hover:text-ink'
                )}
              >
                {value}
              </button>
            ))}
          </div>
          <span className="ml-auto text-[9.5px] font-semibold text-ink-3">{icons.length}</span>
        </div>

        <div className="slim-scroll -mx-1 flex gap-1 overflow-x-auto px-1 pb-0.5">
          {['All', ...ICON_GROUPS].map((name) => (
            <button
              key={name}
              type="button"
              onClick={() => setGroup(name)}
              aria-pressed={group === name}
              className={cn(
                'shrink-0 rounded-full border px-2 py-0.5 text-[9.5px] font-semibold transition',
                group === name
                  ? 'border-primary/40 bg-primary/10 text-primary'
                  : 'border-line bg-glass text-ink-3 hover:text-ink'
              )}
            >
              {name}
            </button>
          ))}
        </div>
      </div>

      <div className="slim-scroll min-h-0 flex-1 overflow-y-auto px-2 pb-4">
        {icons.length === 0 ? (
          <div className="mx-1 mt-6 rounded-xl border border-dashed border-line px-4 py-8 text-center">
            <Shapes className="mx-auto h-5 w-5 text-ink-3" />
            <p className="mt-2 text-[12px] font-semibold text-ink">No icons match “{query}”</p>
            <p className="mt-1 text-[11px] text-ink-3">Try “cart”, “mail” or “heart”.</p>
          </div>
        ) : (
          <div className="grid grid-cols-6 gap-1">
            {icons.map((icon) => (
              <button
                key={icon.name}
                type="button"
                onClick={() => add(icon)}
                title={`Add ${icon.label}`}
                aria-label={`Add ${icon.label} icon`}
                className="group grid aspect-square place-items-center rounded-lg border border-transparent text-ink-2 transition hover:border-primary/30 hover:bg-primary/[0.07] hover:text-primary"
              >
                <svg
                  viewBox="0 0 24 24"
                  width="18"
                  height="18"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                  dangerouslySetInnerHTML={{ __html: icon.body }}
                />
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="shrink-0 border-t border-line px-3 py-2">
        <p className="text-[10px] leading-relaxed text-ink-3">
          Tap an icon to drop it onto the page. It takes the colour of the text around it.
        </p>
      </div>
    </div>
  );
}
