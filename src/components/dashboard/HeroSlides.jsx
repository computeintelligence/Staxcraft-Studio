import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Check,
  Code2,
  FileCode2,
  Globe,
  Laptop,
  Monitor,
  MonitorSmartphone,
  Smartphone,
  Tv,
  Upload,
} from 'lucide-react';
import DeviceMockup from '@/components/dashboard/DeviceMockup';
import HeroAppScreen from '@/components/dashboard/HeroAppScreen';

/**
 * The dashboard hero is a slideshow: one slide per converter. Every slide owns
 * its own kicker, headline, copy, calls to action, proof points and preview, so
 * the hero never repeats the same pitch twice.
 */

const PRIMARY_CLASS =
  'group inline-flex items-center gap-2.5 rounded-full bg-[linear-gradient(120deg,#6d28d9,#4f46e5_55%,#7c3aed)] py-2 pl-5 pr-2 text-[12.5px] font-semibold tracking-[-0.01em] text-white shadow-[0_22px_40px_-20px_rgba(79,70,229,0.75)] transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_26px_44px_-20px_rgba(79,70,229,0.85)]';

const SECONDARY_CLASS =
  'inline-flex items-center gap-1.5 rounded-full border border-[#241a52]/[0.1] bg-white/75 px-4 py-2.5 text-[12.5px] font-medium text-[#2a2450] shadow-[0_14px_28px_-24px_rgba(49,27,120,0.6)] backdrop-blur-sm transition duration-200 hover:-translate-y-0.5 hover:bg-white dark:border-white/20 dark:bg-white/[0.08] dark:text-white/85 dark:shadow-none dark:hover:bg-white/[0.14]';

function Accent({ children }) {
  return (
    <span className="relative inline-block">
      <span className="bg-[linear-gradient(100deg,#7c3aed,#4f46e5_48%,#ec4899)] bg-clip-text text-transparent">
        {children}
      </span>
      <span
        aria-hidden="true"
        className="absolute inset-x-0 -bottom-1 h-[3px] rounded-full bg-[linear-gradient(90deg,rgba(124,58,237,0.55),rgba(236,72,153,0.12))]"
      />
    </span>
  );
}

/* ---------------------------------------------------------------- previews */

function WebsiteVisual() {
  return (
    <div className="relative">
      <div
        aria-hidden="true"
        className="absolute inset-2 rounded-full bg-[radial-gradient(circle,rgba(167,139,250,0.55),transparent_70%)] blur-2xl"
      />
      <div className="relative -rotate-[4deg] transition-transform duration-500 hover:rotate-0">
        <DeviceMockup screen={<HeroAppScreen />} className="relative w-[164px]" float />

        <span className="absolute -left-16 top-14 hidden items-center gap-1.5 rounded-full border border-[#241a52]/[0.06] bg-white/90 px-2.5 py-1 text-[10px] font-semibold text-[#241a52] shadow-[0_18px_32px_-22px_rgba(49,27,120,0.6)] backdrop-blur-md dark:border-white/20 dark:bg-white/[0.14] dark:text-white dark:shadow-none min-[980px]:inline-flex">
          <span className="grid h-3.5 w-3.5 place-items-center rounded-full bg-[#4ade80]/90 text-[#08351f]">
            <Check className="h-2.5 w-2.5" strokeWidth={3.2} />
          </span>
          APK ready
        </span>
        <span className="absolute -right-10 bottom-16 hidden items-center gap-1.5 rounded-full border border-[#241a52]/[0.06] bg-white/90 px-2.5 py-1 text-[10px] font-semibold text-[#241a52] shadow-[0_18px_32px_-22px_rgba(49,27,120,0.6)] backdrop-blur-md dark:border-white/20 dark:bg-white/[0.14] dark:text-white dark:shadow-none min-[980px]:inline-flex">
          <MonitorSmartphone className="h-3 w-3 text-[#6d28d9] dark:text-white/80" strokeWidth={2} />
          iOS coming soon
        </span>
      </div>
    </div>
  );
}

const REPO_FILES = ['package.json', 'src/App.jsx', 'public/icon.png'];

function CodebaseVisual() {
  return (
    <div className="relative w-full max-w-[186px]">
      <div
        aria-hidden="true"
        className="absolute -inset-3 rounded-[26px] bg-[radial-gradient(circle_at_30%_20%,rgba(124,58,237,0.32),transparent_70%)] blur-2xl"
      />
      <div className="relative rounded-[18px] border border-white/70 bg-white/85 p-3 shadow-[0_24px_44px_-30px_rgba(49,27,120,0.7)] backdrop-blur-xl dark:border-white/12 dark:bg-white/[0.09] dark:shadow-none">
        <div className="flex items-center justify-between gap-2">
          <span className="flex min-w-0 items-center gap-1 text-[9px] font-semibold text-[#241a52] dark:text-white">
            <Code2 className="h-3 w-3 shrink-0 text-[#6d28d9] dark:text-[#c4b5fd]" strokeWidth={2.2} />
            <span className="truncate">storefront</span>
          </span>
          <span className="shrink-0 rounded-full bg-[#f1edff] px-1.5 py-0.5 text-[7.5px] font-semibold uppercase tracking-[0.1em] text-[#5b3df5] dark:bg-white/10 dark:text-white/70">
            main
          </span>
        </div>

        <ul className="mt-2 space-y-1">
          {REPO_FILES.map((file) => (
            <li
              key={file}
              className="flex items-center gap-1.5 rounded-[7px] bg-[#f7f5ff]/80 px-1.5 py-[3px] text-[8px] text-[#4b4569] dark:bg-white/[0.06] dark:text-white/70"
            >
              <FileCode2 className="h-2.5 w-2.5 shrink-0 text-[#8b85a6] dark:text-white/40" strokeWidth={2} />
              <span className="truncate">{file}</span>
              <Check className="ml-auto h-2.5 w-2.5 shrink-0 text-[#16a34a] dark:text-[#4ade80]" strokeWidth={3} />
            </li>
          ))}
        </ul>

        <div className="mt-2 rounded-[10px] bg-[#f7f4ff] p-2 dark:bg-white/[0.06]">
          <div className="flex items-center justify-between text-[8px] font-semibold text-[#4b4569] dark:text-white/70">
            <span>Compiling</span>
            <span>64%</span>
          </div>
          <div className="mt-1 h-1 overflow-hidden rounded-full bg-[#e6dfff] dark:bg-white/10">
            <div className="h-full w-[64%] rounded-full bg-[linear-gradient(90deg,#7c3aed,#4f46e5)]" />
          </div>
        </div>

        <div className="mt-2 flex items-center gap-1">
          <span className="inline-flex items-center gap-1 rounded-full bg-white px-1.5 py-0.5 text-[7.5px] font-medium text-[#3b3560] ring-1 ring-inset ring-[#241a52]/[0.07] dark:bg-white/10 dark:text-white/75 dark:ring-white/15">
            <Smartphone className="h-2.5 w-2.5" strokeWidth={2.2} />
            Android
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-white px-1.5 py-0.5 text-[7.5px] font-medium text-[#3b3560] ring-1 ring-inset ring-[#241a52]/[0.07] dark:bg-white/10 dark:text-white/75 dark:ring-white/15">
            <MonitorSmartphone className="h-2.5 w-2.5" strokeWidth={2.2} />
            iOS
          </span>
        </div>
      </div>
    </div>
  );
}

function TvVisual() {
  return (
    <div className="relative w-full max-w-[186px]">
      <div
        aria-hidden="true"
        className="absolute -inset-3 rounded-[26px] bg-[radial-gradient(circle_at_60%_20%,rgba(99,102,241,0.32),transparent_70%)] blur-2xl"
      />
      <div className="relative rounded-[18px] border border-white/70 bg-white/85 p-2.5 shadow-[0_24px_44px_-30px_rgba(49,27,120,0.7)] backdrop-blur-xl dark:border-white/12 dark:bg-white/[0.09] dark:shadow-none">
        <div className="relative overflow-hidden rounded-[10px] border-[3px] border-[#241a52] bg-[linear-gradient(155deg,#241a52,#0c0824)] p-1.5 dark:border-white/25">
          <div className="flex items-center gap-1">
            <span className="grid h-3 w-3 place-items-center rounded-[3px] bg-[linear-gradient(135deg,#a78bfa,#6366f1)] text-[5px] font-bold text-white">
              L
            </span>
            <span className="text-[6px] font-semibold text-white">Lumen</span>
            <span className="ml-auto text-[5px] text-white/40">9:41</span>
          </div>

          <div className="mt-1.5 grid grid-cols-3 gap-1" aria-hidden="true">
            <div className="h-6 rounded-[4px] bg-[linear-gradient(140deg,rgba(167,139,250,0.85),rgba(99,102,241,0.7))] ring-1 ring-inset ring-white/40" />
            <div className="h-6 rounded-[4px] bg-white/12" />
            <div className="h-6 rounded-[4px] bg-white/12" />
          </div>

          <div className="mt-1.5 flex items-center justify-between" aria-hidden="true">
            <div className="h-0.5 w-10 rounded-full bg-white/70" />
            <div className="flex gap-0.5">
              <span className="h-0.5 w-0.5 rounded-full bg-white/40" />
              <span className="h-0.5 w-0.5 rounded-full bg-white/40" />
              <span className="h-0.5 w-0.5 rounded-full bg-white/40" />
            </div>
          </div>
        </div>

        <div className="mx-auto h-1.5 w-8 rounded-b-[3px] bg-[#241a52]/70 dark:bg-white/30" aria-hidden="true" />

        <div className="mt-1.5 flex items-center justify-center gap-1">
          <span className="inline-flex items-center gap-1 rounded-full bg-white px-1.5 py-0.5 text-[7.5px] font-medium text-[#3b3560] ring-1 ring-inset ring-[#241a52]/[0.07] dark:bg-white/10 dark:text-white/75 dark:ring-white/15">
            <Tv className="h-2.5 w-2.5" strokeWidth={2.2} />
            Android TV
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-white px-1.5 py-0.5 text-[7.5px] font-medium text-[#3b3560] ring-1 ring-inset ring-[#241a52]/[0.07] dark:bg-white/10 dark:text-white/75 dark:ring-white/15">
            .apk
          </span>
        </div>
      </div>
    </div>
  );
}

const DESKTOP_TARGETS = ['Windows', 'macOS', 'Linux'];

function DesktopVisual() {
  return (
    <div className="relative w-full max-w-[186px]">
      <div
        aria-hidden="true"
        className="absolute -inset-3 rounded-[26px] bg-[radial-gradient(circle_at_40%_30%,rgba(56,189,248,0.28),transparent_70%)] blur-2xl"
      />
      <div className="relative overflow-hidden rounded-[14px] border border-white/70 bg-white/90 shadow-[0_24px_44px_-28px_rgba(49,27,120,0.7)] backdrop-blur-xl dark:border-white/12 dark:bg-white/[0.09] dark:shadow-none">
        <div className="flex items-center gap-1 border-b border-[#241a52]/[0.07] px-2 py-1.5 dark:border-white/10">
          <span className="h-1.5 w-1.5 rounded-full bg-[#ff5f57]" aria-hidden="true" />
          <span className="h-1.5 w-1.5 rounded-full bg-[#febc2e]" aria-hidden="true" />
          <span className="h-1.5 w-1.5 rounded-full bg-[#28c840]" aria-hidden="true" />
          <span className="ml-1 truncate rounded-full bg-[#f4f1fb] px-1.5 py-[1px] text-[7px] text-[#6b6685] dark:bg-white/10 dark:text-white/55">
            lumen.store
          </span>
        </div>
        <div className="p-1.5">
          <div className="h-9 rounded-[6px] bg-[linear-gradient(120deg,#efe9ff,#e2e9ff)] dark:bg-white/10" aria-hidden="true" />
          <div className="mt-1 grid grid-cols-2 gap-1" aria-hidden="true">
            <div className="h-6 rounded-[5px] bg-[#f4f1fb] dark:bg-white/[0.07]" />
            <div className="h-6 rounded-[5px] bg-[#f4f1fb] dark:bg-white/[0.07]" />
          </div>
          <div className="mt-1 h-1 w-[70%] rounded-full bg-[#ece7ff] dark:bg-white/15" aria-hidden="true" />
        </div>
      </div>
      <div className="mt-2 flex flex-wrap items-center justify-center gap-1">
        {DESKTOP_TARGETS.map((target) => (
          <span
            key={target}
            className="inline-flex items-center gap-1 rounded-full border border-[#241a52]/[0.07] bg-white/80 px-1.5 py-0.5 text-[7.5px] font-medium text-[#3b3560] backdrop-blur-sm dark:border-white/15 dark:bg-white/[0.08] dark:text-white/75"
          >
            <Monitor className="h-2.5 w-2.5 text-[#6d28d9] dark:text-white/60" strokeWidth={2} />
            {target}
          </span>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ slides */

export const HERO_SLIDES = [
  {
    key: 'website',
    kicker: 'Website converter',
    icon: Globe,
    headline: (
      <>
        Turn any website into <Accent>a real app</Accent>
      </>
    ),
    description:
      'Paste a link and we package it as a native build — your icon, your colours, store-ready output. No code required.',
    primary: { label: 'Convert a website to an app', to: '/app/new' },
    secondary: { label: 'Upload codebase', to: '/codebase', icon: Upload },
    promises: ['Free to start', 'No code required', 'Store-ready builds'],
    meta: {
      label: 'Builds for',
      items: [
        { label: 'Android', icon: Smartphone },
        { label: 'iOS', icon: MonitorSmartphone },
        { label: 'Android TV', icon: Tv },
        { label: 'Desktop', icon: Laptop },
      ],
    },
    visual: <WebsiteVisual />,
  },
  {
    key: 'codebase',
    kicker: 'Codebase compiler',
    icon: FileCode2,
    headline: (
      <>
        Already have the code? <Accent>Compile it.</Accent>
      </>
    ),
    description:
      'Point us at a GitHub repository or drop a ZIP. We build offline mobile, desktop and Android TV apps from your own source.',
    primary: { label: 'Compile a codebase', to: '/codebase' },
    secondary: { label: 'See recent builds', to: '/builds' },
    promises: ['GitHub or ZIP', 'Offline-capable', 'One source, four targets'],
    meta: {
      label: 'Sources',
      items: [
        { label: 'GitHub repo', icon: Code2 },
        { label: 'ZIP archive', icon: FileCode2 },
        { label: 'Monorepo', icon: Globe },
      ],
    },
    visual: <CodebaseVisual />,
  },
  {
    key: 'tv',
    kicker: 'Android TV converter',
    icon: Tv,
    headline: (
      <>
        Put your website on <Accent>the big screen</Accent>
      </>
    ),
    description:
      'Turn any site into a remote-friendly Android TV app — 10-foot layout, launcher banner and splash screen, compiled from the same project.',
    primary: { label: 'Build an Android TV app', to: '/app/new' },
    secondary: { label: 'Compile from code', to: '/codebase' },
    promises: ['Remote-first navigation', 'Launcher banner included', 'Play Store ready'],
    meta: {
      label: 'Made for',
      items: [
        { label: 'Android TV', icon: Tv },
        { label: '10-foot UI', icon: Monitor },
        { label: 'D-pad remote', icon: Smartphone },
      ],
    },
    visual: <TvVisual />,
  },
  {
    key: 'desktop',
    kicker: 'Desktop converter',
    icon: Monitor,
    headline: (
      <>
        Your website, <Accent>as a desktop app</Accent>
      </>
    ),
    description:
      'Turn any site into a Windows, macOS or Linux app with its own window, icon and installer — from the same project.',
    primary: { label: 'Build a desktop app', to: '/desktop' },
    secondary: { label: 'View pricing', to: '/pricing' },
    promises: ['Windows · macOS · Linux', 'Native window', 'Installer included'],
    meta: {
      label: 'Targets',
      items: [
        { label: 'Windows', icon: Monitor },
        { label: 'macOS', icon: Laptop },
        { label: 'Linux', icon: Monitor },
      ],
    },
    visual: <DesktopVisual />,
  },
];

export function HeroSlide({ slide }) {
  const KickerIcon = slide.icon;
  const SecondaryIcon = slide.secondary.icon;

  return (
    <div className="grid items-center gap-6 min-[720px]:grid-cols-[minmax(0,1fr)_186px]">
      <div className="min-w-0">
        <span className="eyebrow inline-flex items-center gap-2 rounded-full bg-white/70 px-2.5 py-1 text-[#5b4a8f] shadow-[0_10px_24px_-20px_rgba(49,27,120,0.6)] backdrop-blur-sm dark:bg-white/[0.08] dark:text-white/70 dark:shadow-none">
          <KickerIcon className="h-3 w-3 text-[#7c3aed] dark:text-[#c4b5fd]" strokeWidth={2.2} />
          {slide.kicker}
        </span>

        <h1 className="mt-4 font-display text-[32px] font-extrabold leading-[0.95] tracking-[-0.05em] text-[#17123a] sm:text-[42px] xl:text-[48px] dark:text-white">
          {slide.headline}
        </h1>

        <p className="mt-4 max-w-[46ch] text-[13px] leading-[1.65] text-[#565073] sm:text-[14px] dark:text-white/70">
          {slide.description}
        </p>

        <div className="mt-6 flex flex-wrap items-center gap-2.5">
          <Link to={slide.primary.to} className={PRIMARY_CLASS}>
            {slide.primary.label}
            <span className="grid h-7 w-7 place-items-center rounded-full bg-white/20 text-white ring-1 ring-inset ring-white/25 transition-transform duration-200 group-hover:translate-x-0.5">
              <ArrowRight className="h-3.5 w-3.5" strokeWidth={2.3} />
            </span>
          </Link>
          <Link to={slide.secondary.to} className={SECONDARY_CLASS}>
            {SecondaryIcon ? (
              <SecondaryIcon className="h-3.5 w-3.5 text-[#6d28d9] dark:text-white/70" strokeWidth={1.9} />
            ) : null}
            {slide.secondary.label}
          </Link>
        </div>

        <ul className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] text-[#6b6685] dark:text-white/55">
          {slide.promises.map((promise) => (
            <li key={promise} className="inline-flex items-center gap-1.5">
              <Check className="h-3 w-3 text-[#7c3aed] dark:text-[#c4b5fd]" strokeWidth={2.6} />
              {promise}
            </li>
          ))}
        </ul>

        <div className="mt-5 flex flex-wrap items-center gap-1.5 border-t border-[#241a52]/[0.08] pt-4 text-[11px] text-[#3b3560] dark:border-white/10 dark:text-white/70">
          <span className="eyebrow text-[9.5px] tracking-[0.16em] text-[#8b85a6] dark:text-white/40">
            {slide.meta.label}
          </span>
          {slide.meta.items.map(({ label, icon: Icon }) => (
            <span
              key={label}
              className="inline-flex items-center gap-1.5 rounded-full bg-white/70 px-2.5 py-1 shadow-[0_8px_18px_-16px_rgba(49,27,120,0.7)] ring-1 ring-inset ring-[#241a52]/[0.07] backdrop-blur-sm dark:bg-white/[0.07] dark:text-white dark:shadow-none dark:ring-white/[0.12]"
            >
              <Icon className="h-3.5 w-3.5 text-[#6d28d9] dark:text-white/80" strokeWidth={1.8} />
              {label}
            </span>
          ))}
        </div>
      </div>

      <div className="relative hidden justify-center min-[720px]:flex">{slide.visual}</div>
    </div>
  );
}
