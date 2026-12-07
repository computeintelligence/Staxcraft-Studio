import { cn } from '@/lib/utils';

/**
 * The AI Builder mark's language applied to any navigation glyph: a violet →
 * indigo → magenta gradient tile with a white glyph, a soft top sheen and a
 * hairline inner highlight.
 */
const SIZES = {
  sm: 'h-[22px] w-[22px] rounded-[7px]',
  md: 'h-[26px] w-[26px] rounded-[8px]',
  lg: 'h-8 w-8 rounded-[10px]',
};

const GLYPHS = {
  sm: 'h-3 w-3',
  md: 'h-[14px] w-[14px]',
  lg: 'h-4 w-4',
};

export default function GemIcon({ icon: Icon, size = 'md', active = false, className }) {
  return (
    <span
      className={cn(
        'relative grid shrink-0 place-items-center overflow-hidden bg-[linear-gradient(145deg,#8b5cf6_0%,#5b5bf0_55%,#e0519b_100%)] ring-1 ring-inset ring-white/30 transition-all duration-300',
        SIZES[size],
        active
          ? 'shadow-[0_8px_18px_-8px_rgba(94,60,255,0.9)]'
          : 'opacity-80 saturate-[0.9] shadow-[0_4px_10px_-8px_rgba(94,60,255,0.65)]',
        className
      )}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-1/2 bg-[linear-gradient(180deg,rgba(255,255,255,0.42),rgba(255,255,255,0))]"
      />
      <Icon className={cn('relative text-white', GLYPHS[size])} strokeWidth={2} />
    </span>
  );
}
