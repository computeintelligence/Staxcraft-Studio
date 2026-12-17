import { useState } from 'react';
import { Check, FilePlus2, FileText, Pencil, Trash2, X } from 'lucide-react';
import { pageAddress, uniquePagePath } from '@/lib/builderPages';
import { cn } from '@/lib/utils';

/**
 * Every page of the project, with the one open on the canvas marked. A page can
 * be renamed (its address follows the name), re-addressed, opened or deleted.
 */
export default function BuilderPagesPanel({ pages, activePageId, slug, onOpen, onAdd, onUpdate, onDelete }) {
  const [editingId, setEditingId] = useState(null);
  const [draft, setDraft] = useState({ name: '', path: '' });
  const [confirmId, setConfirmId] = useState(null);

  const startEditing = (page) => {
    setConfirmId(null);
    setEditingId(page.id);
    setDraft({ name: page.name, path: page.path });
  };

  const saveEditing = (page) => {
    const name = draft.name.trim() || page.name;
    const path = page.path === '' ? '' : uniquePagePath(pages, draft.path || name, page.id);
    onUpdate(page.id, { name, path });
    setEditingId(null);
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="shrink-0 px-3 pb-2">
        <p className="text-[10.5px] leading-relaxed text-ink-3">
          Every page gets its own address. Link to one by typing its name in the link editor — a page can sit
          at any depth, such as <span className="font-mono text-ink-2">store</span> or{' '}
          <span className="font-mono text-ink-2">store/products</span>.
        </p>
      </div>

      <ul className="slim-scroll min-h-0 flex-1 space-y-1 overflow-y-auto px-2 pb-3">
        {pages.map((page, index) => {
          const active = page.id === activePageId;
          const editing = editingId === page.id;

          return (
            <li
              key={page.id}
              className={cn(
                'rounded-xl border transition',
                active ? 'border-primary/35 bg-primary/[0.06]' : 'border-line bg-glass-2 hover:border-primary/25'
              )}
            >
              {editing ? (
                <form
                  onSubmit={(event) => {
                    event.preventDefault();
                    saveEditing(page);
                  }}
                  className="space-y-1.5 p-2"
                >
                  <input
                    value={draft.name}
                    onChange={(event) => setDraft((previous) => ({ ...previous, name: event.target.value }))}
                    aria-label={`${page.name} name`}
                    placeholder="Page name"
                    autoFocus
                    className="w-full rounded-lg border border-line bg-surface px-2 py-1.5 text-[11.5px] text-ink outline-none focus:border-primary/50"
                  />
                  {page.path === '' ? (
                    <p className="font-mono text-[9.5px] text-ink-3">{pageAddress(slug)} · root page</p>
                  ) : (
                    <span className="flex items-center rounded-lg border border-line bg-surface pl-2">
                      <span className="shrink-0 font-mono text-[9.5px] text-ink-3">/</span>
                      <input
                        value={draft.path}
                        onChange={(event) => setDraft((previous) => ({ ...previous, path: event.target.value }))}
                        aria-label={`${page.name} address`}
                        placeholder="contact"
                        className="min-w-0 flex-1 bg-transparent px-1 py-1.5 font-mono text-[10.5px] text-ink outline-none"
                      />
                    </span>
                  )}
                  <div className="flex items-center gap-1">
                    <button
                      type="submit"
                      className="inline-flex items-center gap-1 rounded-lg bg-primary px-2 py-1 text-[10px] font-bold text-primary-foreground"
                    >
                      <Check className="h-3 w-3" /> Save
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingId(null)}
                      className="inline-flex items-center gap-1 rounded-lg border border-line px-2 py-1 text-[10px] font-bold text-ink-2 transition hover:bg-muted"
                    >
                      <X className="h-3 w-3" /> Cancel
                    </button>
                  </div>
                </form>
              ) : confirmId === page.id ? (
                <div className="p-2">
                  <p className="text-[10.5px] font-semibold text-ink">Delete “{page.name}”?</p>
                  <p className="mt-0.5 text-[10px] leading-snug text-ink-3">Its design is removed from the site.</p>
                  <div className="mt-1.5 flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        onDelete(page.id);
                        setConfirmId(null);
                      }}
                      className="inline-flex items-center gap-1 rounded-lg bg-destructive px-2 py-1 text-[10px] font-bold text-white"
                    >
                      <Trash2 className="h-3 w-3" /> Delete
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmId(null)}
                      className="rounded-lg border border-line px-2 py-1 text-[10px] font-bold text-ink-2 transition hover:bg-muted"
                    >
                      Keep it
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex items-center gap-1 p-1.5">
                  <button
                    type="button"
                    onClick={() => onOpen(page.id)}
                    aria-current={active ? 'page' : undefined}
                    className="flex min-w-0 flex-1 items-center gap-2 rounded-lg px-1 py-0.5 text-left"
                  >
                    <span
                      className={cn(
                        'grid h-7 w-7 shrink-0 place-items-center rounded-lg',
                        active ? 'bg-primary/15 text-primary' : 'bg-muted text-ink-3'
                      )}
                    >
                      <FileText className="h-3.5 w-3.5" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-1">
                        <span className="truncate text-[11.5px] font-semibold text-ink">{page.name}</span>
                        {index === 0 ? (
                          <span className="shrink-0 rounded-full border border-line px-1 text-[8px] font-bold uppercase tracking-[0.08em] text-ink-3">
                            Home
                          </span>
                        ) : null}
                      </span>
                      <span className="block truncate font-mono text-[9.5px] text-ink-3">{pageAddress(slug, page.path)}</span>
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => startEditing(page)}
                    aria-label={`Rename ${page.name}`}
                    className="grid h-6 w-6 shrink-0 place-items-center rounded-md text-ink-3 transition hover:bg-muted hover:text-ink"
                  >
                    <Pencil className="h-3 w-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmId(page.id)}
                    disabled={pages.length <= 1}
                    aria-label={`Delete ${page.name}`}
                    className="grid h-6 w-6 shrink-0 place-items-center rounded-md text-ink-3 transition hover:bg-destructive/10 hover:text-destructive disabled:cursor-not-allowed disabled:opacity-30"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
              )}
            </li>
          );
        })}
      </ul>

      <div className="shrink-0 border-t border-line p-2">
        <button
          type="button"
          onClick={onAdd}
          className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-dashed border-line px-3 py-2 text-[11px] font-bold text-ink-2 transition hover:border-primary/40 hover:text-primary"
        >
          <FilePlus2 className="h-3.5 w-3.5" /> New page
        </button>
      </div>
    </div>
  );
}
