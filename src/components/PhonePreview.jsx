import { NAV_ICONS } from '@/lib/navIcons';
import { domainOf, normalizeUrl } from '@/lib/validation';
import WatermarkBadge from '@/components/WatermarkBadge';
import { Globe, Wifi, BatteryFull, Signal } from 'lucide-react';

export default function PhonePreview({
  appName,
  websiteUrl,
  themeColor = '#4F46E5',
  logoUrl,
  navItems = [],
  watermark = true,
}) {
  const tabs = navItems.filter((item) => item.label && item.label.trim()).slice(0, 5);
  const src = normalizeUrl(websiteUrl);
  const domain = domainOf(websiteUrl);
  const name = appName?.trim() || 'Your app name';

  return (
    <div className="mx-auto w-full max-w-[286px]">
      <div className="rounded-[42px] border-[9px] border-[#111318] bg-[#111318] shadow-[0_40px_70px_-38px_rgba(15,23,42,0.65)]">
        <div className="relative h-[556px] overflow-hidden rounded-[32px] bg-white dark:bg-[#0f1014]">
          <div className="relative z-20 flex items-center justify-between px-5 pt-2.5 text-[10px] font-semibold text-white" style={{ backgroundColor: themeColor }}>
            <span>9:41</span>
            <div className="flex items-center gap-1">
              <Signal className="h-2.5 w-2.5" />
              <Wifi className="h-2.5 w-2.5" />
              <BatteryFull className="h-3 w-3" />
            </div>
          </div>

          <div className="relative z-20 flex items-center gap-2.5 px-4 pb-3 pt-2.5 text-white" style={{ backgroundColor: themeColor }}>
            {logoUrl ? (
              <img src={logoUrl} alt="" className="h-8 w-8 rounded-[9px] object-cover ring-1 ring-white/30" />
            ) : (
              <span className="grid h-8 w-8 place-items-center rounded-[9px] bg-white/20 text-[13px] font-extrabold">
                {name.charAt(0).toUpperCase()}
              </span>
            )}
            <span className="truncate text-[13.5px] font-bold">{name}</span>
          </div>

          <div className="relative h-[calc(100%-118px)] overflow-hidden bg-muted">
            {src ? (
              <>
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-muted text-muted-foreground">
                  <Globe className="h-5 w-5" />
                  <span className="text-[11px] font-semibold">{domain}</span>
                </div>
                <iframe
                  src={src}
                  title="Website preview"
                  className="relative h-full w-full border-0 bg-white"
                  sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
                  loading="lazy"
                />
              </>
            ) : (
              <div className="flex h-full flex-col items-center justify-center gap-2 px-6 text-center">
                <span className="grid h-11 w-11 place-items-center rounded-2xl bg-card text-muted-foreground">
                  <Globe className="h-5 w-5" />
                </span>
                <p className="text-[12px] font-semibold text-foreground">Your website appears here</p>
                <p className="text-[11px] leading-snug text-muted-foreground">Enter a URL and the preview fills with your live site.</p>
              </div>
            )}
          </div>

          {watermark ? (
            <div className="absolute bottom-[62px] right-2 z-10">
              <WatermarkBadge className="dark:bg-black/50 dark:text-slate-300" />
            </div>
          ) : null}

          <nav className="absolute bottom-0 left-0 right-0 z-20 flex items-stretch justify-around border-t border-border bg-white px-1 pb-2 pt-1.5 dark:bg-[#14151a]">
            {tabs.length === 0 ? (
              <span className="py-2 text-[10.5px] font-semibold text-muted-foreground">No tabs yet</span>
            ) : (
              tabs.map((tab, index) => {
                const Icon = NAV_ICONS[tab.icon] || Globe;
                const active = index === 0;
                return (
                  <span key={`${tab.label}-${index}`} className="flex flex-1 flex-col items-center gap-0.5 px-1 py-1">
                    <Icon className="h-[17px] w-[17px]" style={{ color: active ? themeColor : '#9aa0ab' }} />
                    <span
                      className="max-w-full truncate text-[9.5px] font-semibold"
                      style={{ color: active ? themeColor : '#9aa0ab' }}
                    >
                      {tab.label}
                    </span>
                  </span>
                );
              })
            )}
          </nav>
        </div>
      </div>
      <p className="mt-3 text-center text-[11px] font-medium text-muted-foreground">
        Live site preview · some sites block embedding
      </p>
    </div>
  );
}