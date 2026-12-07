import { Bold, Eraser, Italic, Link2, Strikethrough, Underline } from 'lucide-react';
import { cn } from '@/lib/utils';

const ACTIONS = [
  { id: 'bold', label: 'Bold', icon: Bold },
  { id: 'italic', label: 'Italic', icon: Italic },
  { id: 'underline', label: 'Underline', icon: Underline },
  { id: 'strikethrough', label: 'Strike-through', icon: Strikethrough },
  { id: 'link', label: 'Link', icon: Link2 },
  { id: 'removeFormat', label: 'Clear formatting', icon: Eraser },
];

/**
 * Formatting controls for the text being edited on the canvas. They live in the
 * Design panel because GrapesJS's own floating toolbar sits in the canvas hover
 * layer and disappears as soon as the pointer leaves the canvas. Presses keep
 * the in-frame selection alive (see the `.builder-rte-bar` mousedown guard in
 * BuilderCanvas) and run GrapesJS's rich-text actions on that selection.
 *
 * With only a caret in the text (no selection) the action applies to the whole
 * element, which is what clicking "Bold" on a heading is expected to do.
 */
export default function TextToolbar({ editor, state, onLink }) {
  const run = (id) => {
    const rte = editor?.RichTextEditor;
    const instance = rte?.globalRte;
    if (!rte || !instance) return;
    // execCommand applies to the focused document; the canvas frame is the one
    // holding the text selection.
    instance.el?.ownerDocument?.defaultView?.focus();
    const doc = instance.doc;
    const selection = doc?.getSelection();
    if (id !== 'removeFormat' && selection?.rangeCount && selection.isCollapsed && instance.el) {
      const range = doc.createRange();
      range.selectNodeContents(instance.el);
      selection.removeAllRanges();
      selection.addRange(range);
    }
    if (id === 'removeFormat') instance.exec('removeFormat');
    else rte.run(id);
  };

  return (
    <div className="mx-2 mb-2 mt-1 rounded-xl border border-line bg-glass-2 p-1.5">
      <p className="px-1 pb-1 text-[9.5px] font-bold uppercase tracking-[0.09em] text-ink-2">Text style</p>
      <div className="builder-rte-bar grid grid-cols-6 gap-1">
        {ACTIONS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            title={label}
            aria-label={label}
            aria-pressed={Boolean(state?.[id])}
            onClick={() => (id === 'link' ? onLink?.() : run(id))}
            className={cn(
              'grid h-7 place-items-center rounded-lg border border-transparent transition',
              state?.[id]
                ? 'border-primary/35 bg-primary/12 text-primary'
                : 'text-ink-2 hover:bg-muted hover:text-ink'
            )}
          >
            <Icon className="h-3.5 w-3.5" strokeWidth={2} />
          </button>
        ))}
      </div>
    </div>
  );
}
