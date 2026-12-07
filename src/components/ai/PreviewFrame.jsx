import { useEffect, useRef, useState } from 'react';
import { AlertTriangle, MousePointerClick, Wrench } from 'lucide-react';
import { assembleDocument, readPreviewStorage, writePreviewStorage } from '@/lib/aiBuilder';
import { cn } from '@/lib/utils';

const WIDTHS = { desktop: '100%', tablet: '820px', mobile: '390px' };

/**
 * Renders the generated app inside a sandboxed frame. The frame has no
 * same-origin access to the host app: it reports errors, console output and
 * inspected elements through postMessage, and its localStorage calls are
 * persisted by the parent.
 */
export default function PreviewFrame({
  files,
  projectId,
  device = 'desktop',
  reloadToken = 0,
  onConsole,
  inspect = false,
  onSelect,
  blocked = false,
  errors = [],
  onRepair,
}) {
  const storage = useRef(readPreviewStorage(projectId));
  const [doc, setDoc] = useState('');
  // A new document only takes effect when the frame is created with it, so the
  // version bumps the key and mounts a fresh frame for every render.
  const [version, setVersion] = useState(0);

  useEffect(() => {
    if (blocked) {
      setDoc('');
      return;
    }
    storage.current = readPreviewStorage(projectId);
    setDoc(assembleDocument(files, { storage: storage.current, inspect }));
    setVersion((current) => current + 1);
  }, [files, projectId, reloadToken, inspect, blocked]);

  useEffect(() => {
    const handler = (event) => {
      const data = event.data;
      if (!data || data.source !== 'ai-preview') return;
      if (data.kind === 'storage') {
        storage.current = data.data && typeof data.data === 'object' ? data.data : {};
        writePreviewStorage(projectId, storage.current);
      } else if (data.kind === 'error') {
        onConsole?.({
          level: 'error',
          message: String(data.message || 'Unknown error'),
          stack: String(data.stack || ''),
          origin: String(data.origin || 'client'),
          line: Number(data.line || 0),
          status: Number(data.status || 0),
          url: String(data.url || ''),
          body: String(data.body || ''),
        });
      } else if (data.kind === 'console') {
        onConsole?.({ level: 'error', message: String(data.message || ''), origin: 'console' });
      } else if (data.kind === 'inspect') {
        onSelect?.({
          selector: String(data.selector || ''),
          tag: String(data.tag || ''),
          text: String(data.text || ''),
          outerHTML: String(data.outerHTML || ''),
        });
      }
    };
    window.addEventListener('message', handler);
    return () => window.removeEventListener('message', handler);
  }, [projectId, onConsole, onSelect]);

  return (
    <div className="flex h-full min-h-0 items-stretch justify-center overflow-hidden bg-surface-2 p-0 min-[900px]:p-4">
      <div
        className={cn(
          'relative h-full overflow-hidden bg-white transition-[width] duration-300',
          device === 'desktop'
            ? 'w-full rounded-none min-[900px]:rounded-[18px]'
            : 'my-auto h-[calc(100%-16px)] rounded-[26px] border-[6px] border-[#23232f] shadow-[0_30px_70px_-30px_rgba(15,23,42,0.35)]'
        )}
        style={{ width: WIDTHS[device] || '100%', maxWidth: '100%' }}
      >
        {blocked ? (
          <div className="grid h-full place-items-center bg-surface-2 px-5 text-center">
            <div className="max-w-sm">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#ff9d5c]/15 text-[#ffc79a]">
                <AlertTriangle className="h-4 w-4" />
              </span>
              <p className="mt-3 text-[13px] font-semibold text-ink">Preview paused</p>
              <p className="mt-1 text-[11.5px] leading-relaxed text-ink-3">
                The generated code has a syntax error, so it is not being rendered.
              </p>
              {errors.length ? (
                <p className="mt-2 rounded-lg border border-line bg-surface-2 px-2.5 py-2 text-left font-mono text-[10.5px] leading-relaxed text-[#c0392b]">
                  {errors[0].file} line {errors[0].line}: {errors[0].message}
                </p>
              ) : null}
              {onRepair ? (
                <button
                  type="button"
                  onClick={onRepair}
                  className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-[#6f5bff] px-3 py-1.5 text-[11.5px] font-semibold text-white transition hover:brightness-110"
                >
                  <Wrench className="h-3.5 w-3.5" />
                  Fix with AI
                </button>
              ) : null}
            </div>
          </div>
        ) : doc ? (
          <iframe
            key={version}
            title="App preview"
            srcDoc={doc}
            sandbox="allow-scripts allow-forms allow-modals allow-popups allow-downloads"
            className="h-full w-full border-0 bg-white"
          />
        ) : (
          <div className="grid h-full place-items-center bg-surface-2 text-[12px] text-ink-3">Preparing preview…</div>
        )}

        {inspect && !blocked ? (
          <div className="pointer-events-none absolute left-1/2 top-2 z-10 -translate-x-1/2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#6f5bff] px-2.5 py-1 text-[10.5px] font-semibold text-white shadow-[0_8px_24px_-10px_rgba(15,23,42,0.35)]">
              <MousePointerClick className="h-3 w-3" />
              Click any element to target it
            </span>
          </div>
        ) : null}
      </div>
    </div>
  );
}
