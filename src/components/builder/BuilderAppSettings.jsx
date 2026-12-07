import { useRef, useState } from 'react';
import { ExternalLink, Image as ImageIcon, Loader2, Trash2, Upload } from 'lucide-react';
import { uploadBuilderAsset } from '@/lib/builderProjects';
import { withSiteFormSettings } from '@/lib/builderForms';
import { cn } from '@/lib/utils';

/**
 * One uploaded brand image (app icon or favicon): a live preview, an upload
 * button that stores the file in the public builder-assets bucket, and a
 * remove button. The URL is saved with the project on the next canvas save.
 */
function AssetField({ label, hint, value, onChange, previewClass, rounded }) {
  const inputRef = useRef(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const pick = async (fileList) => {
    const file = Array.from(fileList || [])[0];
    if (!file) return;
    if (!String(file.type || '').startsWith('image/')) {
      setError('Pick an image file.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      onChange(await uploadBuilderAsset(file));
    } catch (uploadError) {
      setError(uploadError?.message || 'Upload failed.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex items-center gap-2.5 rounded-xl border border-line bg-glass-2 p-2">
      <span
        className={cn(
          'grid shrink-0 place-items-center overflow-hidden border border-line bg-white text-ink-3',
          rounded,
          previewClass
        )}
      >
        {value ? (
          <img src={value} alt={`${label} preview`} className="h-full w-full object-cover" />
        ) : (
          <ImageIcon className="h-4 w-4" />
        )}
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-[11px] font-semibold text-ink">{label}</p>
        <p className={cn('truncate text-[9.5px]', error ? 'text-destructive' : 'text-ink-3')}>{error || hint}</p>
      </div>
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        disabled={busy}
        aria-label={`Upload ${label}`}
        title={`Upload ${label}`}
        className="grid h-7 w-7 shrink-0 place-items-center rounded-lg border border-line bg-glass text-ink-2 transition hover:border-primary/40 hover:text-primary disabled:opacity-60"
      >
        {busy ? <Loader2 className="h-3 w-3 animate-spin" /> : <Upload className="h-3 w-3" />}
      </button>
      {value ? (
        <button
          type="button"
          onClick={() => onChange('')}
          aria-label={`Remove ${label}`}
          title={`Remove ${label}`}
          className="grid h-7 w-7 shrink-0 place-items-center rounded-lg border border-line bg-glass text-ink-3 transition hover:border-destructive/30 hover:text-destructive"
        >
          <Trash2 className="h-3 w-3" />
        </button>
      ) : null}
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="sr-only"
        aria-label={`${label} file`}
        onChange={(event) => {
          pick(event.target.files);
          event.target.value = '';
        }}
      />
    </div>
  );
}

/** App name, public address and brand icons, shown in the editor's left panel. */
export default function BuilderAppSettings({
  appName,
  slug,
  onAppName,
  onSlug,
  publishedUrl,
  appIcon,
  favicon,
  onAppIcon,
  onFavicon,
  formSettings,
  onFormSettings,
}) {
  return (
    <div className="space-y-3">
      <section className="rounded-2xl border border-line bg-glass p-3">
        <h2 className="text-[12.5px] font-semibold text-ink">App details</h2>
        <p className="mt-0.5 text-[10.5px] leading-relaxed text-ink-3">
          The name appears on your dashboard and the installers. The address is where the site lives.
        </p>

        <label className="mt-2.5 block">
          <span className="text-[9.5px] font-bold uppercase tracking-[0.1em] text-ink-3">App name</span>
          <input
            value={appName}
            onChange={(event) => onAppName(event.target.value)}
            placeholder="My app"
            className="mt-1 w-full rounded-xl border border-line bg-glass-2 px-2.5 py-2 text-[12px] text-ink outline-none focus:border-primary/50"
          />
        </label>

        <label className="mt-2 block">
          <span className="text-[9.5px] font-bold uppercase tracking-[0.1em] text-ink-3">Address</span>
          <span className="mt-1 flex items-center rounded-xl border border-line bg-glass-2 pl-2.5">
            <span className="shrink-0 font-mono text-[10px] text-ink-3">/site/</span>
            <input
              value={slug}
              onChange={(event) => onSlug(event.target.value)}
              placeholder="my-app"
              className="min-w-0 flex-1 bg-transparent px-1 py-2 font-mono text-[11px] text-ink outline-none"
            />
          </span>
        </label>
        <p className="mt-1.5 text-[9.5px] leading-relaxed text-ink-3">
          Lowercase letters, numbers and dashes. Saving an address that is already taken fails with a clear message.
        </p>

        {publishedUrl ? (
          <a
            href={publishedUrl}
            target="_blank"
            rel="noreferrer"
            className="mt-2.5 flex items-center gap-1.5 rounded-xl border border-line bg-glass-2 px-2.5 py-2 font-mono text-[10px] text-primary transition hover:bg-muted"
          >
            <ExternalLink className="h-3 w-3 shrink-0" />
            <span className="truncate">{publishedUrl}</span>
          </a>
        ) : (
          <p className="mt-2.5 text-[10px] leading-relaxed text-ink-3">
            Not published yet — use the Build panel to get a public link.
          </p>
        )}
      </section>

      <section className="rounded-2xl border border-line bg-glass p-3">
        <h2 className="text-[12.5px] font-semibold text-ink">App icon &amp; favicon</h2>
        <p className="mt-0.5 text-[10.5px] leading-relaxed text-ink-3">
          Square images, stored with the app. The favicon is what visitors see in the browser tab of your published site.
        </p>

        <div className="mt-2.5 space-y-2">
          <AssetField
            label="App icon"
            hint={appIcon ? 'Uploaded' : 'Square PNG or SVG, 512px or larger'}
            value={appIcon}
            onChange={onAppIcon}
            previewClass="h-11 w-11"
            rounded="rounded-[13px]"
          />
          <AssetField
            label="Favicon"
            hint={favicon ? 'Uploaded' : '32×32 PNG or ICO'}
            value={favicon}
            onChange={onFavicon}
            previewClass="h-9 w-9"
            rounded="rounded-lg"
          />
        </div>
      </section>

      <section className="rounded-2xl border border-line bg-glass p-3">
        <h2 className="text-[12.5px] font-semibold text-ink">Forms &amp; newsletters</h2>
        <p className="mt-0.5 text-[10.5px] leading-relaxed text-ink-3">
          Every submission is saved in the Responses tab. Add an email and each one is also sent to you.
        </p>

        <label className="mt-2.5 block">
          <span className="text-[9.5px] font-bold uppercase tracking-[0.1em] text-ink-3">Notification email</span>
          <input
            type="email"
            value={formSettings?.recipientEmail || ''}
            onChange={(event) =>
              onFormSettings(withSiteFormSettings(formSettings, { recipientEmail: event.target.value }))
            }
            placeholder="you@example.com"
            className="mt-1 w-full rounded-xl border border-line bg-glass-2 px-2.5 py-2 text-[12px] text-ink outline-none focus:border-primary/50"
          />
        </label>

        <label className="mt-2 block">
          <span className="text-[9.5px] font-bold uppercase tracking-[0.1em] text-ink-3">Default success message</span>
          <input
            value={formSettings?.successMessage || ''}
            onChange={(event) =>
              onFormSettings(withSiteFormSettings(formSettings, { successMessage: event.target.value }))
            }
            placeholder="Thanks — we'll be in touch."
            className="mt-1 w-full rounded-xl border border-line bg-glass-2 px-2.5 py-2 text-[12px] text-ink outline-none focus:border-primary/50"
          />
        </label>

        <button
          type="button"
          onClick={() =>
            onFormSettings(withSiteFormSettings(formSettings, { notifyByEmail: formSettings?.notifyByEmail === false }))
          }
          aria-pressed={formSettings?.notifyByEmail !== false}
          className="mt-2 flex w-full items-center justify-between gap-2 rounded-xl border border-line bg-glass-2 px-2.5 py-2 text-left"
        >
          <span className="text-[11px] font-semibold text-ink-2">Email me each submission</span>
          <span
            className={cn(
              'relative h-[16px] w-[28px] shrink-0 rounded-full transition',
              formSettings?.notifyByEmail !== false ? 'bg-primary' : 'bg-line'
            )}
          >
            <span
              className={cn(
                'absolute top-[2px] h-3 w-3 rounded-full bg-white transition',
                formSettings?.notifyByEmail !== false ? 'left-[14px]' : 'left-[2px]'
              )}
            />
          </span>
        </button>

        <p className="mt-1.5 text-[9.5px] leading-relaxed text-ink-3">
          Select a form on the canvas to give it its own recipient, success message or newsletter behaviour.
        </p>
      </section>

      <p className="px-1 text-[10px] leading-relaxed text-ink-3">
        Changes save with the canvas. Press <kbd className="rounded border border-line px-1 font-mono text-[9px]">Ctrl</kbd> +{' '}
        <kbd className="rounded border border-line px-1 font-mono text-[9px]">S</kbd> to save right away.
      </p>
    </div>
  );
}
