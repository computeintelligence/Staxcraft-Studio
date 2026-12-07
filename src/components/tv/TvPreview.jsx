import { Image } from '@/components/ui/image';
import WatermarkBadge from '@/components/WatermarkBadge';
import { domainOf } from '@/lib/validation';

export default function TvPreview({ appName, websiteUrl, logoUrl, watermark = true }) {
  return (
    <div className="rounded-2xl border border-border bg-card p-4">
      <p className="text-[10.5px] font-bold uppercase tracking-[0.16em] text-muted-foreground">TV preview</p>
      <div className="relative mt-3 flex aspect-video flex-col items-center justify-center gap-2 rounded-xl border-4 border-foreground bg-soft-3 p-4 text-center">
        {logoUrl ? (
          <Image src={logoUrl} alt="" fittingType="fit" className="h-10 w-10 rounded-lg" />
        ) : (
          <span className="grid h-10 w-10 place-items-center rounded-lg bg-primary font-bold text-primary-foreground">
            {(appName || 'A').charAt(0).toUpperCase()}
          </span>
        )}
        <p className="max-w-full truncate text-[13px] font-bold">{appName || 'Android TV app'}</p>
        <p className="w-full truncate text-[11px] text-muted-foreground">{domainOf(websiteUrl) || 'Your website'}</p>
        {watermark ? <WatermarkBadge className="absolute bottom-2 left-1/2 -translate-x-1/2" /> : null}
      </div>
      <div aria-hidden="true" className="mx-auto h-2 w-1/3 rounded-b-lg bg-foreground" />
      <p className="mt-3 text-[11px] leading-relaxed text-muted-foreground">A dedicated TV launcher and directional remote navigation are included in the TV build.</p>
    </div>
  );
}