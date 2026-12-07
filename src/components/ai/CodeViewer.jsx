import { useEffect, useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { fileLanguage } from '@/lib/aiBuilder';
import { cn } from '@/lib/utils';

/** Read-only view of the project files with a tab per file. */
export default function CodeViewer({ files }) {
  const paths = Object.keys(files || {}).sort((a, b) => {
    const order = { html: 0, css: 1, js: 2 };
    return (order[fileLanguage(a)] ?? 9) - (order[fileLanguage(b)] ?? 9) || a.localeCompare(b);
  });
  const [active, setActive] = useState(paths[0] || '');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!paths.includes(active)) setActive(paths[0] || '');
  }, [paths, active]);

  const content = files?.[active] || '';

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(content);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      /* clipboard can be blocked; the code is still selectable */
    }
  };

  if (!paths.length) {
    return (
      <div className="grid h-full place-items-center p-8 text-center">
        <p className="max-w-xs text-[12.5px] leading-relaxed text-ink-3">
          Files appear here as the AI writes them.
        </p>
      </div>
    );
  }

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex items-center gap-1 overflow-x-auto border-b border-line px-2 py-2">
        {paths.map((path) => (
          <button
            key={path}
            type="button"
            onClick={() => setActive(path)}
            className={cn(
              'shrink-0 rounded-lg px-2.5 py-1.5 font-mono text-[11.5px] transition-colors',
              path === active ? 'bg-surface-2 text-ink' : 'text-ink-2 hover:bg-surface-2 hover:text-ink-2'
            )}
          >
            {path}
          </button>
        ))}
        <button
          type="button"
          onClick={copy}
          className="ml-auto inline-flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[11px] font-medium text-ink-2 transition-colors hover:bg-surface-2 hover:text-ink"
        >
          {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>

      <div className="slim-scroll min-h-0 flex-1 overflow-auto">
        <pre className="min-h-full p-4 font-mono text-[11.5px] leading-[1.65] text-[#d7d9ea]">
          <code>{content}</code>
        </pre>
      </div>

      <div className="flex items-center justify-between border-t border-line px-3 py-1.5 text-[10px] text-ink-3">
        <span className="font-mono">{active}</span>
        <span>
          {content.split('\n').length} lines · {(content.length / 1024).toFixed(1)} KB
        </span>
      </div>
    </div>
  );
}
