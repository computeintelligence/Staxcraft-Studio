import { useEffect, useState } from 'react';
import { BatteryFull, Signal, Wifi } from 'lucide-react';
import { cn } from '@/lib/utils';

/**
 * Premium, static phone body used by the Recent apps cards (and the hero).
 * It shows the app's own splash screen when one is saved, otherwise its icon on
 * the brand colour, inside a machined titanium frame with side buttons, a
 * dynamic island or punch-hole, status bar, glass reflection and home indicator.
 *
 * The mockup is motionless by default; pass `float` for the hero's gentle drift.
 */
export default function DeviceMockup({
  name,
  themeColor = '#4F46E5',
  logoUrl,
  screenUrl,
  splashUrl,
  platform,
  screen,
  className,
  float = false,
}) {
  const initial = (name || 'A').charAt(0).toUpperCase();
  const isIos = platform === 'ios';
  const artwork = splashUrl || screenUrl || '';
  const [artworkFailed, setArtworkFailed] = useState(false);

  useEffect(() => {
    setArtworkFailed(false);
  }, [artwork]);

  const showArtwork = Boolean(artwork) && !artworkFailed;
  // A custom screen is usually a light app UI, so the status bar and home
  // indicator flip to dark ink to stay legible on it.
  const lightScreen = Boolean(screen) || (!showArtwork && !screenUrl);

  return (
    <div className={cn('relative aspect-[9/19.2]', className)}>
      {/* Brand-tinted ambient glow that lifts the device off the card. */}
      <span
        className="pointer-events-none absolute left-1/2 top-1/2 h-[86%] w-[112%] -translate-x-1/2 -translate-y-1/2 rounded-[50%] opacity-45 blur-2xl"
        style={{ backgroundImage: `radial-gradient(circle, ${themeColor}66 0%, ${themeColor}22 45%, transparent 72%)` }}
        aria-hidden="true"
      />
      <span
        className="pointer-events-none absolute -bottom-[7px] left-1/2 h-[12px] w-[80%] -translate-x-1/2 rounded-[50%] bg-black/50 blur-[7px]"
        aria-hidden="true"
      />

      <div className={cn('relative h-full w-full', float && 'device-float')}>
        {/* Outer metal shell */}
        <div className="relative h-full w-full rounded-[1.85rem] bg-[linear-gradient(148deg,#e6e6ee_0%,#b9b9c6_9%,#5c5c6b_26%,#1b1b24_52%,#24242e_74%,#6e6e7e_92%,#cfcfda_100%)] p-[2.6px] shadow-[0_26px_46px_-22px_rgba(8,6,24,0.85),0_6px_14px_-6px_rgba(8,6,24,0.5)]">
          <span
            className="pointer-events-none absolute inset-0 rounded-[1.85rem] ring-1 ring-inset ring-white/35"
            aria-hidden="true"
          />
          <span
            className="pointer-events-none absolute inset-[1.4px] rounded-[1.8rem] ring-1 ring-inset ring-black/40"
            aria-hidden="true"
          />

          {/* side buttons — mute + volume on the left, power on the right */}
          <span className="absolute -left-[2.6px] top-[13.5%] h-[3.6%] w-[2.6px] rounded-l-[2px] bg-[linear-gradient(90deg,#b4b4c2,#4a4a58)]" aria-hidden="true" />
          <span className="absolute -left-[2.6px] top-[21%] h-[8.5%] w-[2.6px] rounded-l-[2px] bg-[linear-gradient(90deg,#b4b4c2,#4a4a58)]" aria-hidden="true" />
          <span className="absolute -left-[2.6px] top-[31.5%] h-[8.5%] w-[2.6px] rounded-l-[2px] bg-[linear-gradient(90deg,#b4b4c2,#4a4a58)]" aria-hidden="true" />
          <span className="absolute -right-[2.6px] top-[23%] h-[11.5%] w-[2.6px] rounded-r-[2px] bg-[linear-gradient(270deg,#b4b4c2,#4a4a58)]" aria-hidden="true" />

          {/* Bezel */}
          <div className="relative h-full w-full rounded-[1.7rem] bg-[#08080d] p-[2.5px] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.07)]">
            <div className="relative h-full w-full overflow-hidden rounded-[1.55rem] bg-[#05050a]">
              {screen ? (
                screen
              ) : showArtwork ? (
                <img
                  src={artwork}
                  alt={`${name || 'App'} splash screen`}
                  className="h-full w-full object-cover"
                  loading="lazy"
                  decoding="async"
                  onError={() => setArtworkFailed(true)}
                />
              ) : (
                <div
                  className="flex h-full w-full flex-col items-center justify-center gap-2.5"
                  style={{
                    backgroundImage: `radial-gradient(120% 90% at 50% 8%, #ffffff 0%, ${themeColor}1f 58%, ${themeColor}3d 100%)`,
                  }}
                >
                  <span
                    className="absolute inset-x-0 top-0 h-[42%] opacity-70"
                    style={{ backgroundImage: `radial-gradient(60% 100% at 50% 0%, ${themeColor}33, transparent 70%)` }}
                    aria-hidden="true"
                  />
                  {logoUrl ? (
                    <img
                      src={logoUrl}
                      alt=""
                      className="relative h-[27%] w-[27%] rounded-[22%] object-cover shadow-[0_10px_22px_-12px_rgba(20,17,44,0.6)] ring-1 ring-black/[0.07]"
                      loading="lazy"
                    />
                  ) : (
                    <span
                      className="relative grid h-[27%] w-[27%] place-items-center rounded-[22%] text-[13px] font-extrabold shadow-[0_10px_22px_-12px_rgba(20,17,44,0.55)] ring-1 ring-black/[0.07]"
                      style={{ backgroundColor: '#ffffff', color: themeColor }}
                    >
                      {initial}
                    </span>
                  )}
                  <span className="relative max-w-[78%] truncate text-[7px] font-semibold tracking-[0.06em] text-[#1d1b33]/80">
                    {name || 'Your app'}
                  </span>
                  <span className="relative mt-0.5 flex gap-[3px]" aria-hidden="true">
                    {[0, 1, 2].map((dot) => (
                      <span key={dot} className="h-[2px] w-[2px] rounded-full" style={{ backgroundColor: `${themeColor}99` }} />
                    ))}
                  </span>
                </div>
              )}

              {/* Scrims keep the status bar and home indicator readable on any artwork. */}
              {showArtwork ? (
                <>
                  <span
                    className="pointer-events-none absolute inset-x-0 top-0 h-[20%] bg-gradient-to-b from-black/45 via-black/12 to-transparent"
                    aria-hidden="true"
                  />
                  <span
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-[12%] bg-gradient-to-t from-black/35 to-transparent"
                    aria-hidden="true"
                  />
                </>
              ) : null}

              {isIos ? (
                <span className="absolute left-1/2 top-[4.5px] z-20 flex h-[8.5px] w-[34%] -translate-x-1/2 items-center justify-end rounded-full bg-black pr-[2.6px] ring-[0.5px] ring-white/15">
                  <span className="h-[2.6px] w-[2.6px] rounded-full bg-[#16233f] shadow-[0_0_2px_rgba(90,140,255,0.65)]" />
                </span>
              ) : (
                <span className="absolute left-1/2 top-[5px] z-20 grid h-[5px] w-[5px] -translate-x-1/2 place-items-center rounded-full bg-black ring-[0.5px] ring-white/25">
                  <span className="h-[2px] w-[2px] rounded-full bg-[#1b2a4d]" />
                </span>
              )}

              <div
                className={cn(
                  'absolute inset-x-0 top-0 z-10 flex items-center justify-between px-[7px] pt-[5px] text-[6px] font-semibold',
                  lightScreen ? 'text-[#0b0b12]' : 'text-white drop-shadow-[0_1px_1.5px_rgba(0,0,0,0.6)]'
                )}
              >
                <span>9:41</span>
                <span className="flex items-center gap-[2px]">
                  <Signal className="h-[5px] w-[5px]" strokeWidth={2.6} />
                  <Wifi className="h-[5px] w-[5px]" strokeWidth={2.6} />
                  <BatteryFull className="h-[6px] w-[6px]" strokeWidth={2.6} />
                </span>
              </div>

              <span
                className={cn(
                  'absolute bottom-[3.5px] left-1/2 z-20 h-[2.5px] w-[35%] -translate-x-1/2 rounded-full',
                  lightScreen ? 'bg-black/30' : 'bg-white/85 shadow-[0_0_2px_rgba(0,0,0,0.55)]'
                )}
                aria-hidden="true"
              />

              {/* static glass reflection: a diagonal sheen plus an edge highlight */}
              <span
                className="pointer-events-none absolute inset-0 z-10 bg-[linear-gradient(118deg,rgba(255,255,255,0.22)_0%,rgba(255,255,255,0.05)_23%,transparent_41%)]"
                aria-hidden="true"
              />
              <span
                className="pointer-events-none absolute inset-0 z-10 rounded-[1.55rem] ring-1 ring-inset ring-white/[0.09]"
                aria-hidden="true"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
