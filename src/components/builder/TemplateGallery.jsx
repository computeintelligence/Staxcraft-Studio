import { useState } from 'react';
import { Check, LayoutTemplate, RotateCcw } from 'lucide-react';
import PagePreview from '@/components/builder/PagePreview';
import { cn } from '@/lib/utils';

function MiniPreview({ template }) {
  return (
    <div className="h-full w-full overflow-hidden rounded-xl border border-line/60 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]">
      <PagePreview html={template.html} css={template.css} title={template.name} />
    </div>
  );
}

export default function TemplateGallery({ templates, currentId, onApply }) {
  const [pending, setPending] = useState(null);

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="shrink-0 px-3 pb-2">
        <p className="text-[10.5px] leading-relaxed text-ink-3">
          Swap the whole page for a polished starting point. Your app name and address stay the same.
        </p>
      </div>

      {pending ? (
        <div className="mx-3 mb-2 shrink-0 rounded-xl border border-primary/30 bg-primary/[0.06] p-2.5">
          <p className="text-[11.5px] font-semibold text-ink">Use the {pending.name} template?</p>
          <p className="mt-0.5 text-[10px] text-ink-3">This replaces the current design. You can undo it.</p>
          <div className="mt-2 flex gap-1.5">
            <button
              type="button"
              onClick={() => {
                onApply?.(pending);
                setPending(null);
              }}
              className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg bg-primary px-2 py-1.5 text-[11px] font-bold text-primary-foreground"
            >
              <Check className="h-3 w-3" /> Replace
            </button>
            <button
              type="button"
              onClick={() => setPending(null)}
              className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg border border-line px-2 py-1.5 text-[11px] font-semibold text-ink"
            >
              <RotateCcw className="h-3 w-3" /> Keep mine
            </button>
          </div>
        </div>
      ) : null}

      <div className="slim-scroll min-h-0 flex-1 space-y-2 overflow-y-auto px-3 pb-3">
        {templates.map((template) => {
          const active = template.id === currentId;
          return (
            <button
              key={template.id}
              type="button"
              onClick={() => setPending(template)}
              className={cn(
                'group w-full rounded-2xl border p-2 text-left transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]',
                'hover:-translate-y-0.5 hover:shadow-[0_18px_34px_-28px_rgba(40,30,100,0.7)] active:translate-y-0 active:scale-[0.995]',
                active
                  ? 'border-primary/45 bg-primary/[0.05]'
                  : 'border-line bg-glass hover:border-primary/30 hover:bg-glass-2'
              )}
            >
              <div className="aspect-[4/3] w-full overflow-hidden rounded-xl">
                <MiniPreview template={template} />
              </div>
              <div className="mt-2 flex items-start gap-2 px-0.5">
                <span className="mt-1 h-2 w-2 shrink-0 rounded-full" style={{ background: template.accent }} />
                <div className="min-w-0 flex-1">
                  <p className="flex items-center gap-1.5 truncate text-[12px] font-semibold text-ink">
                    {template.name}
                    {active ? <Check className="h-3 w-3 shrink-0 text-primary" /> : null}
                  </p>
                  <p className="truncate text-[10px] text-ink-3">{template.tagline}</p>
                </div>
                <span className="shrink-0 rounded-full border border-line px-1.5 py-0.5 text-[8.5px] font-bold uppercase tracking-[0.08em] text-ink-3">
                  {template.category}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      <div className="shrink-0 border-t border-line px-3 py-2">
        <p className="flex items-center gap-1.5 text-[10px] text-ink-3">
          <LayoutTemplate className="h-3 w-3" /> Templates are fully editable — nothing is locked.
        </p>
      </div>
    </div>
  );
}
