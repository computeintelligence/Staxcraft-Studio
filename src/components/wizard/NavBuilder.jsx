import { Plus, Trash2 } from 'lucide-react';
import { NAV_ICONS, NAV_ICON_KEYS } from '@/lib/navIcons';

const inputClass =
  'h-9 w-full rounded-lg border border-input bg-card px-2.5 text-[12.5px] font-medium outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20';

export default function NavBuilder({ items, onChange }) {
  const update = (index, patch) => {
    onChange(items.map((item, i) => (i === index ? { ...item, ...patch } : item)));
  };

  const addItem = () => {
    if (items.length >= 5) return;
    onChange([...items, { label: '', url: '', icon: 'globe' }]);
  };

  const removeItem = (index) => {
    onChange(items.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <p className="text-[12px] font-semibold text-foreground">Bottom navigation</p>
        <span className="text-[11px] font-medium text-muted-foreground">{items.length}/5 tabs</span>
      </div>

      <div className="space-y-2">
        {items.map((item, index) => (
          <div key={index} className="flex items-start gap-2 rounded-xl border border-border bg-card p-2">
            <select
              value={item.icon}
              onChange={(event) => update(index, { icon: event.target.value })}
              aria-label={`Icon for tab ${index + 1}`}
              className="h-9 w-[74px] shrink-0 rounded-lg border border-input bg-muted px-1.5 text-[11.5px] font-semibold capitalize outline-none"
            >
              {NAV_ICON_KEYS.map((key) => (
                <option key={key} value={key}>
                  {key}
                </option>
              ))}
            </select>
            <div className="grid min-w-0 flex-1 gap-1.5 sm:grid-cols-2">
              <input
                value={item.label}
                onChange={(event) => update(index, { label: event.target.value })}
                placeholder="Tab label"
                aria-label={`Label for tab ${index + 1}`}
                className={inputClass}
              />
              <input
                value={item.url}
                onChange={(event) => update(index, { url: event.target.value })}
                placeholder="/page (leave blank for home)"
                aria-label={`Link for tab ${index + 1}`}
                className={inputClass}
              />
            </div>
            <button
              type="button"
              onClick={() => removeItem(index)}
              aria-label={`Remove tab ${item.label || index + 1}`}
              className="grid h-9 w-8 shrink-0 place-items-center rounded-lg text-muted-foreground transition hover:bg-muted hover:text-destructive"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={addItem}
        disabled={items.length >= 5}
        className="inline-flex items-center gap-1.5 rounded-lg border border-dashed border-border px-2.5 py-1.5 text-[11.5px] font-bold text-muted-foreground transition hover:border-primary hover:text-primary disabled:opacity-50"
      >
        <Plus className="h-3.5 w-3.5" />
        Add tab
      </button>

      <div className="flex flex-wrap gap-1.5 pt-1">
        {items
          .filter((item) => item.label)
          .map((item, index) => {
            const Icon = NAV_ICONS[item.icon] || NAV_ICONS.globe;
            return (
              <span
                key={`${item.label}-${index}`}
                className="inline-flex items-center gap-1 rounded-full bg-muted px-2 py-1 text-[10.5px] font-semibold text-muted-foreground"
              >
                <Icon className="h-3 w-3" />
                {item.label}
              </span>
            );
          })}
      </div>
    </div>
  );
}