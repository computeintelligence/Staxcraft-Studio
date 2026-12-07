import { useMemo, useRef, useState } from 'react';
import { ChevronDown, ChevronRight, Gem, GripVertical, Search, Sparkles } from 'lucide-react';
import { BLOCK_CATEGORIES, BUILDER_BLOCKS } from '@/lib/builderBlocks';
import { getBlockTemplates } from '@/lib/blockTemplates';
import PagePreview from '@/components/builder/PagePreview';
import { cn } from '@/lib/utils';

/**
 * React-owned block palette.
 *
 * Blocks still live in GrapesJS (so drag & drop, undo and saving behave
 * exactly as before); this component only replaces the editor's default
 * palette UI with a searchable, categorised one. Every block also carries a
 * set of premium templates, which open inline so a finished design can be
 * dropped in with one click.
 */
export default function BlockPalette({ editor, onAdded, onRequestMedia }) {
  const [query, setQuery] = useState('');
  const [closed, setClosed] = useState({});
  const [openTemplates, setOpenTemplates] = useState(null);
  const pointer = useRef({ x: 0, y: 0, moved: false });

  const groups = useMemo(() => {
    const term = query.trim().toLowerCase();
    return BLOCK_CATEGORIES.map((category) => ({
      category,
      blocks: BUILDER_BLOCKS.filter((block) => {
        if (block.category !== category) return false;
        if (!term) return true;
        return `${block.label} ${block.hint} ${block.keywords}`.toLowerCase().includes(term);
      }),
    })).filter((group) => group.blocks.length > 0);
  }, [query]);

  const add = (id) => {
    if (!editor) return;
    const block = editor.BlockManager.get(id);
    if (!block) return;
    const added = editor.addComponents(block.getContent());
    if (added?.length) {
      editor.select(added[0]);
      if (id === 'image') onRequestMedia?.();
    }
    onAdded?.();
  };

  const addTemplate = (content) => {
    if (!editor) return;
    const added = editor.addComponents(content);
    if (added?.length) editor.select(added[0]);
    onAdded?.();
    setOpenTemplates(null);
  };

  const startDrag = (id, event) => {
    if (!editor) return;
    const block = editor.BlockManager.get(id);
    if (!block) return;
    pointer.current = { x: event.clientX, y: event.clientY, moved: false };
    editor.BlockManager.startDrag(block, event.nativeEvent);
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="shrink-0 px-3 pb-2">
        <div className="flex items-center gap-2 rounded-xl border border-line bg-glass-2 px-2.5 py-1.5">
          <Search className="h-3.5 w-3.5 shrink-0 text-ink-3" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search blocks"
            aria-label="Search blocks"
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
      </div>

      <div className="slim-scroll min-h-0 flex-1 overflow-y-auto px-2 pb-4">
        {groups.length === 0 ? (
          <div className="mx-1 mt-6 rounded-xl border border-dashed border-line px-4 py-8 text-center">
            <Sparkles className="mx-auto h-5 w-5 text-ink-3" />
            <p className="mt-2 text-[12px] font-semibold text-ink">No blocks match “{query}”</p>
            <p className="mt-1 text-[11px] text-ink-3">Try “hero”, “pricing” or “form”.</p>
          </div>
        ) : (
          groups.map(({ category, blocks }) => {
            const isOpen = query.trim() ? true : !closed[category];
            return (
              <section key={category} className="mb-1">
                <button
                  type="button"
                  onClick={() => setClosed((previous) => ({ ...previous, [category]: !previous[category] }))}
                  aria-expanded={isOpen}
                  className="flex w-full items-center gap-1.5 rounded-lg px-1.5 py-2 text-left transition hover:bg-muted/60"
                >
                  {isOpen ? (
                    <ChevronDown className="h-3 w-3 text-ink-3" />
                  ) : (
                    <ChevronRight className="h-3 w-3 text-ink-3" />
                  )}
                  <span className="flex-1 text-[9.5px] font-bold uppercase tracking-[0.14em] text-ink-3">{category}</span>
                  <span className="rounded-full bg-muted px-1.5 py-0.5 text-[9px] font-bold text-ink-3">{blocks.length}</span>
                </button>

                {isOpen ? (
                  <div className="builder-panel grid gap-1 pb-1.5">
                    {blocks.map((block) => {
                      const templates = getBlockTemplates(block.id);
                      const templatesOpen = openTemplates === block.id;
                      return (
                        <div key={block.id}>
                          <div className="relative">
                            <button
                              type="button"
                              title={`Drag “${block.label}” onto the canvas, or click to add`}
                              aria-label={`Add ${block.label}`}
                              onPointerDown={(event) => startDrag(block.id, event)}
                              onPointerMove={(event) => {
                                const { x, y } = pointer.current;
                                if (Math.hypot(event.clientX - x, event.clientY - y) > 6) pointer.current.moved = true;
                              }}
                              onClick={() => {
                                if (pointer.current.moved) return;
                                add(block.id);
                              }}
                              className={cn(
                                'group flex w-full items-center gap-2.5 rounded-xl border border-transparent px-2 py-2 text-left transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]',
                                'hover:-translate-y-0.5 hover:border-line hover:bg-glass-2 hover:shadow-[0_10px_22px_-20px_rgba(40,30,100,0.6)] active:translate-y-0 active:scale-[0.99]',
                                templates.length > 0 && 'pr-11'
                              )}
                            >
                              <span
                                className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-line bg-glass text-ink-2 transition-all duration-200 group-hover:-translate-y-px group-hover:border-primary/30 group-hover:text-primary [&>svg]:h-[15px] [&>svg]:w-[15px]"
                                aria-hidden="true"
                                dangerouslySetInnerHTML={{ __html: block.media }}
                              />
                              <span className="min-w-0 flex-1">
                                <span className="block truncate text-[12px] font-semibold text-ink">{block.label}</span>
                                <span className="block truncate text-[10px] text-ink-3">{block.hint}</span>
                              </span>
                              {templates.length === 0 ? (
                                <GripVertical className="h-3.5 w-3.5 shrink-0 text-ink-3/50 opacity-0 transition group-hover:opacity-100" />
                              ) : null}
                            </button>

                            {templates.length > 0 ? (
                              <button
                                type="button"
                                onClick={() => setOpenTemplates(templatesOpen ? null : block.id)}
                                aria-expanded={templatesOpen}
                                aria-label={`${templatesOpen ? 'Hide' : 'Show'} ${block.label} templates`}
                                title={`${templates.length} premium ${block.label} templates`}
                                className={cn(
                                  'absolute right-1.5 top-1/2 inline-flex -translate-y-1/2 items-center gap-1 rounded-full border px-1.5 py-1 text-[9px] font-bold transition',
                                  templatesOpen
                                    ? 'border-primary/40 bg-primary/10 text-primary'
                                    : 'border-line bg-glass text-ink-3 hover:border-primary/40 hover:text-primary'
                                )}
                              >
                                <Gem className="h-2.5 w-2.5" />
                                {templates.length}
                              </button>
                            ) : null}
                          </div>

                          {templatesOpen ? (
                            <div className="builder-panel mb-2 mt-1 space-y-1.5 rounded-xl border border-line bg-glass-2/70 p-2">
                              <div className="flex items-center justify-between gap-2 px-0.5">
                                <span className="text-[9px] font-bold uppercase tracking-[0.14em] text-ink-3">
                                  {block.label} templates
                                </span>
                                <span className="inline-flex items-center gap-1 text-[8.5px] font-bold uppercase tracking-[0.1em] text-primary">
                                  <Gem className="h-2.5 w-2.5" /> Premium
                                </span>
                              </div>
                              {templates.map((template) => (
                                <button
                                  key={template.id}
                                  type="button"
                                  onClick={() => addTemplate(template.content)}
                                  title={`Add the ${template.name} ${block.label.toLowerCase()}`}
                                  className="group/template block w-full overflow-hidden rounded-xl border border-line bg-white text-left transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-[0_14px_26px_-22px_rgba(40,30,100,0.7)] active:translate-y-0"
                                >
                                  <div className="h-20 w-full overflow-hidden border-b border-line/70 bg-white">
                                    <PagePreview html={template.content} title={template.name} />
                                  </div>
                                  <div className="flex items-start gap-2 px-2 py-1.5">
                                    <div className="min-w-0 flex-1">
                                      <p className="truncate text-[11px] font-semibold text-ink">{template.name}</p>
                                      <p className="truncate text-[9.5px] text-ink-3">{template.note}</p>
                                    </div>
                                    <span className="shrink-0 rounded-full bg-primary/10 px-1.5 py-0.5 text-[8px] font-bold uppercase tracking-[0.08em] text-primary opacity-0 transition group-hover/template:opacity-100">
                                      Use
                                    </span>
                                  </div>
                                </button>
                              ))}
                            </div>
                          ) : null}
                        </div>
                      );
                    })}
                  </div>
                ) : null}
              </section>
            );
          })
        )}
      </div>

      <div className="shrink-0 border-t border-line px-3 py-2">
        <p className="text-[10px] leading-relaxed text-ink-3">
          Drag a block onto the canvas — or tap the{' '}
          <span className="inline-flex items-center gap-0.5 align-middle font-semibold text-ink-2">
            <Gem className="h-2.5 w-2.5" /> count
          </span>{' '}
          to browse its premium templates.
        </p>
      </div>
    </div>
  );
}
