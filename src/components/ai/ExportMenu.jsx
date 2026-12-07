import { useEffect, useRef, useState } from 'react';
import { Download, FileArchive, FileCode2, Loader2 } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';
import { downloadHtml } from '@/lib/aiBuilder';
import { downloadProject } from '@/lib/aiExport';
import { cn } from '@/lib/utils';

/** Downloads the generated app as a full project bundle or a single HTML file. */
export default function ExportMenu({ name, files, plan, disabled = false }) {
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const rootRef = useRef(null);
  const fullstack = Object.keys(files || {}).some((path) => path === 'schema.sql' || /^api\//.test(path));

  useEffect(() => {
    if (!open) return undefined;
    const close = (event) => {
      if (!rootRef.current?.contains(event.target)) setOpen(false);
    };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, [open]);

  const run = async (kind) => {
    setBusy(true);
    setOpen(false);
    try {
      if (kind === 'zip') {
        await downloadProject(name, files, plan);
        toast({
          title: 'Project downloaded',
          description: fullstack
            ? 'Source, schema.sql, edge functions and a setup README are in the zip.'
            : 'Source files and a setup README are in the zip.',
        });
      } else {
        downloadHtml(name, files);
        toast({ title: 'HTML downloaded', description: 'One self-contained file with every asset inlined.' });
      }
    } catch (error) {
      toast({ variant: 'destructive', title: 'Could not export', description: error?.message || 'Try again.' });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        disabled={disabled || busy}
        aria-label="Export project"
        aria-expanded={open}
        className="grid h-8 w-8 place-items-center rounded-lg text-ink-2 transition-colors hover:bg-surface-2 hover:text-ink disabled:opacity-40"
      >
        {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Download className="h-3.5 w-3.5" />}
      </button>

      {open ? (
        <div className="absolute right-0 top-9 z-30 w-64 overflow-hidden rounded-xl border border-line bg-surface p-1 shadow-[0_18px_40px_-20px_rgba(15,23,42,0.25)]">
          <button
            type="button"
            onClick={() => run('zip')}
            className="flex w-full items-start gap-2 rounded-lg px-2.5 py-2 text-left transition-colors hover:bg-surface-2"
          >
            <FileArchive className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
            <span>
              <span className="block text-[12px] font-semibold text-ink">Project bundle (.zip)</span>
              <span className="block text-[10.5px] leading-relaxed text-ink-3">
                {fullstack ? 'Source, schema, edge functions, setup notes' : 'Source and setup notes'}
              </span>
            </span>
          </button>
          <button
            type="button"
            onClick={() => run('html')}
            className={cn('flex w-full items-start gap-2 rounded-lg px-2.5 py-2 text-left transition-colors hover:bg-surface-2')}
          >
            <FileCode2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ink-3" />
            <span>
              <span className="block text-[12px] font-semibold text-ink">Single HTML file</span>
              <span className="block text-[10.5px] leading-relaxed text-ink-3">One file, every asset inlined</span>
            </span>
          </button>
        </div>
      ) : null}
    </div>
  );
}
