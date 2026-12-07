import { cn } from '@/lib/utils';
import { AndroidGlyph, AppleGlyph, LinuxGlyph, WindowsGlyph } from '@/components/platform-graphics';

/* One dark ink tile for every platform, with the glyph carrying the brand hue —
   the same visual language as the sidebar's active pill and primary buttons. */
const PLATFORMS = {
  android: { label: 'Android', glyph: AndroidGlyph, mark: 'text-[#7ee2a8]' },
  android_tv: { label: 'Android TV', glyph: AndroidGlyph, mark: 'text-[#9d8bff]' },
  ios: { label: 'iOS', glyph: AppleGlyph, mark: 'text-[#dfe3ec]' },
  macos: { label: 'macOS', glyph: AppleGlyph, mark: 'text-[#dfe3ec]' },
  windows: { label: 'Windows', glyph: WindowsGlyph, mark: 'text-[#7cc0ff]' },
  linux: { label: 'Linux', glyph: LinuxGlyph, mark: 'text-[#ffd166]' },
};

const SIZES = {
  xs: 'h-6 w-6 rounded-[8px]',
  sm: 'h-7 w-7 rounded-[9px]',
  md: 'h-10 w-10 rounded-[13px]',
  lg: 'h-12 w-12 rounded-[16px]',
  xl: 'h-14 w-14 rounded-[18px]',
};

const GLYPHS = {
  xs: 'h-3 w-3',
  sm: 'h-3.5 w-3.5',
  md: 'h-[19px] w-[19px]',
  lg: 'h-[22px] w-[22px]',
  xl: 'h-[26px] w-[26px]',
};

export default function PlatformIcon({ platform, className, size = 'md' }) {
  const config = PLATFORMS[platform] ?? { label: 'Platform', glyph: WindowsGlyph, mark: 'text-ink-2' };
  const Glyph = config.glyph;

  return (
    <span
      className={cn(
        'grid shrink-0 place-items-center border border-white/12 bg-gradient-to-b from-[#33333d] to-[#101016]',
        'shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_10px_18px_-12px_rgba(10,10,25,0.75)] dark:from-[#3a3654] dark:to-[#1b1930]',
        SIZES[size],
        className
      )}
      aria-label={config.label}
      title={config.label}
    >
      <Glyph className={cn(GLYPHS[size], config.mark)} />
    </span>
  );
}

export { PLATFORMS as PLATFORM_STYLES };