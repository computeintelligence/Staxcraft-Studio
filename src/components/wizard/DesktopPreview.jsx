import { Image } from '@/components/ui/image';
import WatermarkBadge from '@/components/WatermarkBadge';
import { domainOf } from '@/lib/validation';

export default function DesktopPreview({ appName, websiteUrl, logoUrl, watermark = true }) {
  return (
    <div className="rounded-2xl border border-border bg-card p-4">
      <p className="text-[10.5px] font-bold uppercase tracking-[0.16em] text-muted-foreground">Window preview</p>

      <div className="mt-3 overflow-hidden rounded-xl border border-border bg-soft-2">
        <div className="flex items-center gap-1.5 border-b border-border/70 bg-card/70 px-3 py-2">
          <span className="h-2 w-2 rounded-full bg-destructive/60" aria-hidden="true" />
          <span className="h-2 w-2 rounded-full bg-warning/70" aria-hidden="true" />
          <span className="h-2 w-2 rounded-full bg-emerald-500/60" aria-hidden="true" />
          <span className="ml-2 truncate text-[10.5px] font-semibold text-muted-foreground">{appName || 'Your app'}</span>
        </div>
        <div className="relative flex h-[150px] flex-col items-center justify-center gap-2 px-4 text-center">
          {logoUrl ? (
            <Image src={logoUrl} alt="" fittingType="fill" className="h-12 w-12 rounded-xl object-cover" />
          ) : (
            <span className="grid h-12 w-12 place-items-center rounded-xl bg-primary text-[15px] font-extrabold text-primary-foreground">
              {(appName || 'A').charAt(0).toUpperCase()}
            </span>
          )}
          <p className="text-[12.5px] font-bold">{appName || 'Desktop app'}</p>
          <p className="w-full truncate text-[11px] font-medium text-muted-foreground">
            {domainOf(websiteUrl) || 'yourwebsite.com'}
          </p>
          {watermark ? <WatermarkBadge className="absolute bottom-2 left-1/2 -translate-x-1/2" /> : null}
        </div>
      </div>

      <p className="mt-3 text-[11px] leading-relaxed text-muted-foreground">
        The installer icon, window title and splash come from this setup.
      </p>
    </div>
  );
}