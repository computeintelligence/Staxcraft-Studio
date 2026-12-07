import { useRef, useState } from 'react';
import { FileArchive, Upload, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import IconTile from '@/components/IconTile';
import { formatBytes, MAX_ZIP_BYTES } from '@/lib/codebasePlatforms';

export default function ZipDropzone({ file, onPick, disabled }) {
  const inputRef = useRef(null);
  const [dragging, setDragging] = useState(false);

  const choose = (picked) => {
    if (!picked) return;
    onPick(picked);
  };

  return (
    <div
      onDragOver={(event) => {
        event.preventDefault();
        if (!disabled) setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(event) => {
        event.preventDefault();
        setDragging(false);
        if (disabled) return;
        const dropped = event.dataTransfer.files?.[0];
        if (dropped) choose(dropped);
      }}
      className={cn(
        'rounded-2xl border-2 border-dashed p-6 text-center transition',
        dragging ? 'border-primary bg-accent' : 'border-border bg-soft-1',
        disabled && 'opacity-60'
      )}
    >
      <input
        ref={inputRef}
        type="file"
        accept=".zip,application/zip,application/x-zip-compressed"
        className="hidden"
        disabled={disabled}
        onChange={(event) => choose(event.target.files?.[0])}
      />

      {file ? (
        <div className="flex flex-wrap items-center justify-center gap-3">
          <IconTile>
            <FileArchive />
          </IconTile>
          <div className="text-left">
            <p className="max-w-[220px] truncate text-[12.5px] font-bold">{file.name}</p>
            <p className="text-[11px] font-medium text-muted-foreground">{formatBytes(file.size)}</p>
          </div>
          <button
            type="button"
            onClick={() => onPick(null)}
            disabled={disabled}
            aria-label="Remove the selected archive"
            className="grid h-8 w-8 place-items-center rounded-full border border-border bg-card text-muted-foreground transition hover:text-foreground"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      ) : (
        <>
          <IconTile className="mx-auto">
            <Upload />
          </IconTile>
          <p className="mt-3 text-[13px] font-bold">Drop your .zip archive here</p>
          <p className="mt-1 text-[11.5px] leading-relaxed text-muted-foreground">
            A built site with <span className="font-semibold text-foreground">index.html</span>, or your project folder
            with a <span className="font-semibold text-foreground">package.json</span> build script, up to{' '}
            {formatBytes(MAX_ZIP_BYTES)}.
          </p>
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={disabled}
            className="mt-3 rounded-xl border border-border bg-card px-3.5 py-2 text-[11.5px] font-bold transition hover:bg-muted disabled:opacity-60"
          >
            Choose a file
          </button>
        </>
      )}
    </div>
  );
}