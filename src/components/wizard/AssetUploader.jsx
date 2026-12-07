import { useEffect, useRef, useState } from 'react';
import { Loader2, Trash2, Upload } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { Image } from '@/components/ui/image';
import { ARTWORK_TARGETS, describeArtwork, readImageSize } from '@/lib/artwork';
import { cn } from '@/lib/utils';

export default function AssetUploader({ label, hint, value, onChange, aspect = 'square', bucket = 'app-icons' }) {
  const inputRef = useRef(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [size, setSize] = useState(null);

  useEffect(() => {
    let alive = true;
    if (!value) {
      setSize(null);
      return undefined;
    }
    readImageSize(value).then((next) => {
      if (alive) setSize(next);
    });
    return () => {
      alive = false;
    };
  }, [value]);

  /**
   * The desktop installer tools only read real PNG artwork, so any other image
   * (WebP, JPEG, ...) is re-encoded as a PNG before it is stored.
   */
  const asPng = async (file) => {
    if (file.type === 'image/png') return file;
    const bitmap = await createImageBitmap(file);
    const canvas = document.createElement('canvas');
    canvas.width = bitmap.width;
    canvas.height = bitmap.height;
    canvas.getContext('2d').drawImage(bitmap, 0, 0);
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
    if (!blob) throw new Error('That image could not be converted to PNG. Try another file.');
    return new File([blob], file.name.replace(/\.[^.]+$/, '') + '.png', { type: 'image/png' });
  };

  const handleFile = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('Choose a PNG or JPG image.');
      return;
    }
    setError('');
    setBusy(true);
    try {
      const artwork = await asPng(file);
      const { file_url } = await base44.integrations.Core.UploadPublicFile({ file: artwork, bucket });
      onChange(file_url);
    } catch (err) {
      setError(err?.message || 'Upload failed. Try again.');
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  const boxes = {
    square: 'h-[86px] w-[86px] rounded-2xl',
    portrait: 'h-[136px] w-[82px] rounded-xl',
    desktop: 'h-[92px] w-[138px] rounded-xl',
    tv: 'h-[92px] w-[164px] rounded-xl',
  };
  const boxClass = boxes[aspect] || boxes.square;
  const targetLabel = (ARTWORK_TARGETS[aspect] || ARTWORK_TARGETS.square).label;
  const note = describeArtwork(size, aspect);

  return (
    <div className="space-y-2">
      <p className="text-[12px] font-semibold text-foreground">{label}</p>
      <div className="flex items-start gap-3">
        <div
          className={`${boxClass} grid shrink-0 place-items-center overflow-hidden border border-dashed border-border bg-muted`}
        >
          {value ? (
            <Image src={value} alt="" fittingType="fill" className="h-full w-full object-cover" />
          ) : (
            <span className="text-[10px] font-semibold text-muted-foreground">{targetLabel.replace(/ /g, '')}</span>
          )}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              disabled={busy}
              className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-2.5 py-1.5 text-[11.5px] font-bold transition hover:bg-muted disabled:opacity-60"
            >
              {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />}
              {value ? 'Replace' : 'Upload'}
            </button>
            {value ? (
              <button
                type="button"
                onClick={() => onChange('')}
                className="inline-flex items-center gap-1 rounded-lg px-1.5 py-1.5 text-[11.5px] font-semibold text-muted-foreground hover:text-destructive"
                aria-label={`Remove ${label}`}
              >
                <Trash2 className="h-3.5 w-3.5" />
                Remove
              </button>
            ) : null}
          </div>
          <p className="mt-1.5 text-[11px] leading-snug text-muted-foreground">{hint}</p>
          {note ? (
            <p
              className={cn(
                'mt-1 text-[11px] font-semibold leading-snug',
                note.tone === 'warn' ? 'text-warning' : note.tone === 'ok' ? 'text-success' : 'text-muted-foreground'
              )}
            >
              {note.text}
            </p>
          ) : null}
          {error ? <p className="mt-1 text-[11px] font-semibold text-destructive">{error}</p> : null}
        </div>
      </div>
      <input ref={inputRef} type="file" accept="image/*" onChange={handleFile} className="hidden" />
    </div>
  );
}