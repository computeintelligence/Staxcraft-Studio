import { useEffect, useRef } from 'react';
import { AlertCircle, CheckCircle2, FolderOpen, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import IconTile from '@/components/IconTile';
import { formatBytes } from '@/lib/codebasePlatforms';
import { MAX_FOLDER_FILES, MAX_PACKED_FOLDER_BYTES, collectFolderFiles } from '@/lib/folderZip';

function supported() {
  return typeof document !== 'undefined' && 'webkitdirectory' in document.createElement('input');
}

export default function FolderSource({ folder, onPick, disabled, error }) {
  const inputRef = useRef(null);
  const canPick = supported();

  useEffect(() => {
    const input = inputRef.current;
    if (!input) return;
    input.setAttribute('webkitdirectory', '');
    input.setAttribute('directory', '');
  }, []);

  const choose = (fileList) => {
    if (!fileList || fileList.length === 0) return;
    const collected = collectFolderFiles(fileList);
    if (collected.count === 0) {
      onPick(null, 'That folder has no files that can be compiled — dependency and build folders are skipped.');
      return;
    }
    if (collected.count > MAX_FOLDER_FILES) {
      onPick(null, `That folder holds ${collected.count} files. The limit is ${MAX_FOLDER_FILES} — try the desktop companion instead.`);
      return;
    }
    if (collected.totalBytes > MAX_PACKED_FOLDER_BYTES) {
      onPick(
        null,
        `That folder is ${formatBytes(collected.totalBytes)}. The packed limit is ${formatBytes(MAX_PACKED_FOLDER_BYTES)} — try the desktop companion instead.`
      );
      return;
    }
    if (!collected.hasEntry && !collected.hasManifest) {
      onPick(
        null,
        'That folder has no index.html and no package.json with a build script. Pick your project folder or its built site.'
      );
      return;
    }
    onPick(collected, '');
  };

  return (
    <div className={cn('rounded-2xl border-2 border-dashed p-5 text-center', 'border-border bg-soft-1', disabled && 'opacity-60')}>
      <input
        ref={inputRef}
        type="file"
        multiple
        className="hidden"
        disabled={disabled}
        onChange={(event) => {
          choose(event.target.files);
          event.target.value = '';
        }}
      />

      {!canPick ? (
        <div className="mx-auto max-w-sm">
          <IconTile tone="warning" className="mx-auto">
            <AlertCircle />
          </IconTile>
          <p className="mt-3 text-[13px] font-bold">This browser cannot open a folder</p>
          <p className="mt-1 text-[11.5px] leading-relaxed text-muted-foreground">
            Folder selection needs a desktop browser such as Chrome, Edge, Firefox or Safari. Use the{' '}
            <span className="font-semibold text-foreground">desktop companion</span> instead — it works everywhere.
          </p>
        </div>
      ) : folder ? (
        <div className="flex flex-wrap items-center justify-center gap-3">
          <IconTile>
            <FolderOpen />
          </IconTile>
          <div className="text-left">
            <p className="max-w-[220px] truncate text-[12.5px] font-bold">{folder.folderName}</p>
            <p className="text-[11px] font-medium text-muted-foreground">
              {folder.count} files · {formatBytes(folder.totalBytes)}
              {folder.skipped ? ` · ${folder.skipped} skipped` : ''}
            </p>
            <p className="mt-1 inline-flex items-center gap-1 text-[10.5px] font-semibold text-success">
              <CheckCircle2 className="h-3 w-3" />
              {folder.hasEntry ? 'index.html found' : 'Build script found'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onPick(null, '')}
            disabled={disabled}
            aria-label="Clear the selected folder"
            className="grid h-8 w-8 place-items-center rounded-full border border-border bg-card text-muted-foreground transition hover:text-foreground"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      ) : (
        <>
          <IconTile className="mx-auto">
            <FolderOpen />
          </IconTile>
          <p className="mt-3 text-[13px] font-bold">Choose your project folder</p>
          <p className="mx-auto mt-1 max-w-sm text-[11.5px] leading-relaxed text-muted-foreground">
            The folder is read in your browser, packed and uploaded for you — no zipping by hand.
          </p>
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={disabled}
            className="mt-3 rounded-xl border border-border bg-card px-3.5 py-2 text-[11.5px] font-bold transition hover:bg-muted disabled:opacity-60"
          >
            Select folder
          </button>
          <p className="mt-2.5 text-[10.5px] font-medium text-muted-foreground">
            node_modules, .git and build folders are left out automatically. Up to {formatBytes(MAX_PACKED_FOLDER_BYTES)} including archive overhead.
          </p>
        </>
      )}

      {error ? <p className="mt-3 text-[11.5px] font-semibold text-destructive">{error}</p> : null}
    </div>
  );
}