import { useState } from 'react';
import { Check, Copy, Laptop } from 'lucide-react';
import { cn } from '@/lib/utils';
import IconTile from '@/components/IconTile';
import ZipDropzone from '@/components/codebase/ZipDropzone';

const SHELLS = [
  {
    id: 'unix',
    label: 'macOS / Linux',
    command: [
      'cd /path/to/your/project',
      'zip -r myapps-source.zip . \\',
      '  -x "node_modules/*" ".git/*" "dist/*" "build/*" ".next/*" "*.DS_Store"',
    ].join('\n'),
    note: 'Ships with macOS and Linux. The archive lands in the same folder.',
  },
  {
    id: 'windows',
    label: 'Windows',
    command: [
      'cd C:\\path\\to\\your\\project',
      'Remove-Item -Recurse -Force node_modules -ErrorAction SilentlyContinue',
      'Compress-Archive -Path * -DestinationPath myapps-source.zip -Force',
    ].join('\n'),
    note: 'Run in PowerShell. node_modules is removed first so the archive stays small.',
  },
];

export default function CompanionSource({ file, onPick, disabled }) {
  const [shell, setShell] = useState('unix');
  const [copied, setCopied] = useState(false);

  const active = SHELLS.find((item) => item.id === shell) || SHELLS[0];

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(active.command);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch (error) {
      setCopied(false);
    }
  };

  return (
    <div className="space-y-3 rounded-[22px] border border-line bg-glass p-4 backdrop-blur-[18px]">
      <div className="flex items-start gap-2.5">
        <IconTile size="sm" className="h-8 w-8 rounded-[10px] [&_svg]:h-[15px] [&_svg]:w-[15px]">
          <Laptop />
        </IconTile>
        <div>
          <p className="text-[12px] font-bold">Package the project on your own machine</p>
          <p className="mt-0.5 text-[11px] leading-relaxed text-muted-foreground">
            The companion is a one-line command you run in your project folder. It packs exactly what the compiler
            needs and leaves everything on your computer until you attach the archive below.
          </p>
        </div>
      </div>

      <div className="flex gap-1.5">
        {SHELLS.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setShell(item.id)}
            disabled={disabled}
            className={cn(
              'rounded-lg border px-2.5 py-1.5 text-[11px] font-bold transition',
              item.id === shell
                ? 'border-primary bg-card text-primary'
                : 'border-transparent text-muted-foreground hover:text-foreground',
              disabled && 'opacity-60'
            )}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="relative overflow-hidden rounded-xl border border-border bg-card">
        <pre className="hide-scrollbar overflow-x-auto px-3 py-3 pr-11 font-mono text-[11px] leading-relaxed text-foreground">
          {active.command}
        </pre>
        <button
          type="button"
          onClick={copy}
          aria-label="Copy the companion command"
          className="absolute right-2 top-2 grid h-7 w-7 place-items-center rounded-lg border border-border bg-soft-1 text-muted-foreground transition hover:text-foreground"
        >
          {copied ? <Check className="h-3.5 w-3.5 text-success" /> : <Copy className="h-3.5 w-3.5" />}
        </button>
      </div>

      <p className="text-[10.5px] font-medium leading-relaxed text-muted-foreground">{active.note}</p>

      <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-muted-foreground">
        Then attach the archive it created
      </p>
      <ZipDropzone file={file} onPick={onPick} disabled={disabled} />
    </div>
  );
}