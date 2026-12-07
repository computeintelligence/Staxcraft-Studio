import { useEffect, useRef, useState } from 'react';
import { Image as ImageIcon, Loader2, Sparkles, Upload } from 'lucide-react';
import { uploadBuilderAsset } from '@/lib/builderProjects';
import StockMediaPanel from './StockMediaPanel';
import { cn } from '@/lib/utils';

function toAsset(model) {
  return {
    src: model.get('src'),
    name: model.get('name') || 'Image',
    type: model.get('type') || 'image',
  };
}

const TABS = [
  { id: 'uploads', label: 'Uploads', icon: Upload },
  { id: 'stock', label: 'Stock', icon: Sparkles },
];

/**
 * Media library backed by the editor's asset manager, which saves uploads to
 * the public builder-assets bucket. The Stock tab offers free photos and
 * videos from Unsplash and Mixkit. Clicking an image inserts it at the end of
 * the page, or swaps the source of the image selected on the canvas.
 */
export default function MediaPanel({ editor, onError }) {
  const [tab, setTab] = useState('uploads');
  const [assets, setAssets] = useState([]);
  const [uploading, setUploading] = useState(0);
  const fileRef = useRef(null);

  useEffect(() => {
    if (!editor) return undefined;
    const collection = editor.AssetManager.getAll();
    const refresh = () => setAssets(collection.map(toAsset));
    refresh();
    collection.on('add remove reset change', refresh);
    return () => collection.off('add remove reset change', refresh);
  }, [editor]);

  const upload = async (fileList) => {
    if (!editor) return;
    const files = Array.from(fileList || []).filter((file) => String(file.type || '').startsWith('image/'));
    if (!files.length) return;
    setUploading(files.length);
    try {
      for (const file of files) {
        const url = await uploadBuilderAsset(file);
        editor.AssetManager.add({ src: url, name: file.name, type: 'image' });
      }
    } catch (error) {
      onError?.(error);
    } finally {
      setUploading(0);
    }
  };

  const insert = (asset) => {
    if (!editor) return;
    const selected = editor.getSelected();
    if (selected && selected.is('image')) {
      selected.set('src', asset.src);
      return;
    }
    const added = editor.addComponents(
      `<img src="${asset.src}" alt="" style="display:block;width:100%;height:auto;border-radius:16px" />`
    );
    if (added?.length) editor.select(added[0]);
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="shrink-0 px-3 pb-2">
        <div className="grid grid-cols-2 gap-1 rounded-xl bg-muted p-1">
          {TABS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              aria-pressed={tab === id}
              className={cn(
                'inline-flex items-center justify-center gap-1.5 rounded-lg px-2 py-1.5 text-[11.5px] font-semibold transition',
                tab === id ? 'bg-surface text-primary shadow-sm' : 'text-ink-3 hover:text-ink'
              )}
            >
              <Icon className="h-3.5 w-3.5" />
              {label}
            </button>
          ))}
        </div>
      </div>

      {tab === 'stock' ? (
        <StockMediaPanel editor={editor} />
      ) : (
        <>
          <div className="flex shrink-0 items-center gap-2 px-3 pb-2">
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              disabled={uploading > 0}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-line bg-glass-2 px-3 py-2 text-[11.5px] font-semibold text-ink transition hover:border-primary/40 hover:text-primary disabled:opacity-60"
            >
              {uploading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />}
              {uploading ? `Uploading ${uploading}…` : 'Upload images'}
            </button>
            <span className="rounded-full bg-muted px-2 py-1 text-[9.5px] font-bold text-ink-3">{assets.length}</span>
          </div>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            multiple
            aria-label="Upload image file"
            className="sr-only"
            onChange={(event) => {
              upload(event.target.files);
              event.target.value = '';
            }}
          />

          <div className="slim-scroll min-h-0 flex-1 overflow-y-auto px-3 pb-3">
            {assets.length === 0 ? (
              <div className="mt-4 rounded-xl border border-dashed border-line px-4 py-9 text-center">
                <ImageIcon className="mx-auto h-5 w-5 text-ink-3" />
                <p className="mt-2 text-[12px] font-semibold text-ink">No images yet</p>
                <p className="mt-1 text-[11px] leading-relaxed text-ink-3">
                  Upload a logo, product shot or background, or pick a free photo from the Stock tab.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                {assets.map((asset, index) => (
                  <button
                    key={`${asset.src}-${index}`}
                    type="button"
                    onClick={() => insert(asset)}
                    title={`Insert ${asset.name}`}
                    className={cn(
                      'group relative aspect-square overflow-hidden rounded-xl border border-line bg-glass-2',
                      'transition hover:border-primary/50 hover:shadow-[0_12px_26px_-20px_rgba(40,30,100,0.7)]'
                    )}
                  >
                    <img src={asset.src} alt={asset.name} className="h-full w-full object-cover" loading="lazy" />
                    <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/65 to-transparent px-2 py-1.5 text-left text-[9.5px] font-semibold text-white opacity-0 transition group-hover:opacity-100">
                      Insert
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="shrink-0 border-t border-line px-3 py-2">
            <p className="text-[10px] leading-relaxed text-ink-3">
              Click an image to add it. With an image selected on the canvas, clicking swaps its source.
            </p>
          </div>
        </>
      )}
    </div>
  );
}
