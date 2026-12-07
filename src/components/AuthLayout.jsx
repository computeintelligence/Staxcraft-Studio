import { Link } from 'react-router-dom';
import { Check, MonitorSmartphone, Smartphone, Tv } from 'lucide-react';
import { BRAND_LOGO_URL } from '@/lib/brand';

// Studio photo behind the story panel. It stays decorative: the copy sits on a
// dark scrim so it is legible at every size.
const STORY_IMAGE =
  'https://images.unsplash.com/photo-1551650975-87deedd944c3?auto=format&fit=crop&w=1200&q=75';

const HIGHLIGHTS = [
  'Android, iOS, Android TV and desktop from one project',
  'Your icon, name and colours on every build',
  'Store-ready files — no installer code to write',
];

const TARGETS = [
  { label: 'Android', icon: Smartphone },
  { label: 'iOS', icon: MonitorSmartphone },
  { label: 'TV', icon: Tv },
];

export default function AuthLayout({ title, subtitle, footer, children }) {
  return (
    <div className="relative min-h-screen bg-page p-[clamp(10px,2.4vw,28px)]">
      <div
        className="app-shell-bg absolute inset-[clamp(10px,2.4vw,28px)] overflow-hidden rounded-[32px] border border-line"
        aria-hidden="true"
      >
        <span className="glass-orb orb-a" />
        <span className="glass-orb orb-b" />
        <span className="glass-orb orb-c" />
      </div>

      <div className="relative mx-auto flex min-h-[calc(100dvh-clamp(20px,4.8vw,56px))] w-full max-w-[1120px] flex-col justify-center gap-6 px-4 py-6 lg:flex-row lg:items-stretch lg:gap-12 lg:px-6 lg:py-10">
        {/* Brand — sits above the story on mobile, beside the form on desktop */}
        <Link to="/" className="mx-auto inline-flex items-center gap-2.5 lg:hidden" aria-label="staxcraft studio home">
          <img
            src={BRAND_LOGO_URL}
            alt="staxcraft studio"
            className="h-9 w-auto dark:[filter:invert(1)_hue-rotate(180deg)]"
          />
        </Link>

        {/* Story panel — first on mobile, left on desktop */}
        <div className="order-1 w-full min-w-0 lg:flex-1">
          <div className="relative isolate flex h-full min-h-[300px] flex-col justify-end overflow-hidden rounded-[28px] border border-line px-6 pb-11 pt-7 shadow-[0_30px_70px_-50px_rgba(40,25,100,0.7)] sm:min-h-[360px] lg:min-h-[600px] lg:px-9 lg:pb-9 lg:pt-9">
            <img
              src={STORY_IMAGE}
              alt="Designer working on an app interface"
              className="absolute inset-0 -z-20 h-full w-full object-cover"
              decoding="async"
            />
            <span
              aria-hidden="true"
              className="absolute inset-0 -z-10 bg-[linear-gradient(to_top,rgba(9,6,26,0.96)_0%,rgba(13,9,34,0.9)_32%,rgba(15,10,38,0.5)_64%,rgba(18,12,44,0.55)_100%)]"
            />

            <h2 className="max-w-[24ch] font-heading text-[26px] font-semibold leading-[1.08] tracking-[-0.03em] text-white sm:text-[32px] lg:text-[36px]">
              Ship your website as{' '}
              <span className="bg-[linear-gradient(100deg,#c4b5fd,#a5b4fc_55%,#f9a8d4)] bg-clip-text text-transparent">
                a real app.
              </span>
            </h2>

            <p className="mt-3 max-w-[44ch] text-[12.5px] leading-relaxed text-white/70 sm:text-[13.5px]">
              Website, codebase, Android TV or desktop — sign in to pick up your projects and turn them into branded,
              store-ready builds.
            </p>

            <ul className="mt-5 grid gap-2 text-[12px] text-white/85 sm:text-[12.5px]">
              {HIGHLIGHTS.map((highlight) => (
                <li key={highlight} className="flex items-start gap-2">
                  <Check className="mt-[2px] h-3.5 w-3.5 shrink-0 text-[#a5b4fc]" strokeWidth={3} />
                  {highlight}
                </li>
              ))}
            </ul>

            <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-white/15 pt-4">
              {TARGETS.map(({ label, icon: Icon }) => (
                <span
                  key={label}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.08] px-2.5 py-1 text-[10.5px] font-medium text-white/75 backdrop-blur-sm"
                >
                  <Icon className="h-3 w-3" strokeWidth={2} />
                  {label}
                </span>
              ))}
              <span className="text-[10.5px] text-white/45">+ desktop</span>
            </div>
          </div>
        </div>

        {/* Sign-in card — below the story on mobile, right on desktop */}
        <div className="order-2 w-full lg:w-[404px] lg:shrink-0 lg:self-center">
          <Link to="/" className="mb-7 hidden items-center gap-2.5 lg:inline-flex" aria-label="staxcraft studio home">
            <img
              src={BRAND_LOGO_URL}
              alt="staxcraft studio"
              className="h-10 w-auto dark:[filter:invert(1)_hue-rotate(180deg)]"
            />
          </Link>

          <div className="relative z-10 -mt-10 rounded-[26px] border border-line bg-glass p-6 shadow-[0_1px_0_rgba(255,255,255,0.6)_inset,0_30px_60px_-40px_rgba(70,60,140,0.4)] backdrop-blur-2xl sm:p-7 lg:mt-0">
            <h1 className="font-heading text-[25px] font-semibold tracking-[-0.03em] text-ink sm:text-[28px]">{title}</h1>
            {subtitle ? <p className="mt-1.5 text-[13px] text-ink-2">{subtitle}</p> : null}
            <div className="mt-6">{children}</div>
          </div>

          {footer ? <p className="mt-5 text-center text-[12.5px] text-ink-2">{footer}</p> : null}
        </div>
      </div>
    </div>
  );
}
