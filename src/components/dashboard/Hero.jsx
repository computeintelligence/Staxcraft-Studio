import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { HERO_SLIDES, HeroSlide } from '@/components/dashboard/HeroSlides';
import { cn } from '@/lib/utils';

const AUTOPLAY_MS = 8000;

/**
 * Dashboard hero. The whole section is the slideshow: each slide pitches a
 * different converter, and the controls sit beside the greeting so nothing is
 * stacked underneath the hero.
 */
export default function Hero() {
  const count = HERO_SLIDES.length;
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchStart = useRef(null);

  const go = useCallback((next) => setIndex(((next % count) + count) % count), [count]);

  useEffect(() => {
    if (paused) return undefined;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return undefined;
    const timer = setInterval(() => setIndex((current) => (current + 1) % count), AUTOPLAY_MS);
    return () => clearInterval(timer);
  }, [paused, count]);

  return (
    <section
      className="relative isolate overflow-hidden"
      aria-roledescription="carousel"
      aria-label="Converters"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
    >
      {/* Soft light that fades out well inside the section, so the hero has no
          edges of its own and reads as part of the page canvas. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(58%_72%_at_14%_-8%,rgba(221,208,255,0.5),transparent_68%),radial-gradient(52%_64%_at_96%_0%,rgba(207,228,255,0.45),transparent_70%),radial-gradient(48%_58%_at_84%_108%,rgba(255,217,236,0.35),transparent_70%),radial-gradient(44%_56%_at_6%_104%,rgba(211,246,234,0.35),transparent_70%)] dark:bg-[radial-gradient(58%_72%_at_14%_-8%,rgba(124,92,255,0.2),transparent_68%),radial-gradient(52%_64%_at_96%_0%,rgba(70,130,240,0.15),transparent_70%)]"
      />

      <div className="relative px-5 pb-5 pt-7 sm:px-9 sm:pb-7 sm:pt-9">
        <div className="flex items-center justify-end gap-3">
          <div className="flex shrink-0 items-center gap-2">
            <div className="flex items-center gap-1.5">
              {HERO_SLIDES.map((slide, position) => (
                <button
                  key={slide.key}
                  type="button"
                  onClick={() => go(position)}
                  aria-label={`Show the ${slide.kicker} slide`}
                  aria-current={index === position}
                  className={cn(
                    'h-1.5 rounded-full transition-all duration-300',
                    index === position
                      ? 'w-6 bg-[linear-gradient(90deg,#6d28d9,#7c3aed)] dark:bg-white dark:bg-none'
                      : 'w-1.5 bg-[#241a52]/15 hover:bg-[#241a52]/30 dark:bg-white/25 dark:hover:bg-white/40'
                  )}
                />
              ))}
            </div>

            <div className="ml-0.5 hidden items-center gap-1.5 sm:flex">
              <button
                type="button"
                onClick={() => go(index - 1)}
                aria-label="Previous slide"
                className="grid h-7 w-7 place-items-center rounded-full border border-[#241a52]/[0.08] bg-white/75 text-[#4b4569] shadow-[0_8px_18px_-14px_rgba(49,27,120,0.7)] backdrop-blur-sm transition-colors hover:bg-white hover:text-[#5b3df5] dark:border-white/15 dark:bg-white/[0.06] dark:text-white/70 dark:shadow-none dark:hover:bg-white/[0.12] dark:hover:text-white"
              >
                <ChevronLeft className="h-4 w-4" strokeWidth={1.9} />
              </button>
              <button
                type="button"
                onClick={() => go(index + 1)}
                aria-label="Next slide"
                className="grid h-7 w-7 place-items-center rounded-full border border-[#241a52]/[0.08] bg-white/75 text-[#4b4569] shadow-[0_8px_18px_-14px_rgba(49,27,120,0.7)] backdrop-blur-sm transition-colors hover:bg-white hover:text-[#5b3df5] dark:border-white/15 dark:bg-white/[0.06] dark:text-white/70 dark:shadow-none dark:hover:bg-white/[0.12] dark:hover:text-white"
              >
                <ChevronRight className="h-4 w-4" strokeWidth={1.9} />
              </button>
            </div>
          </div>
        </div>

        <div
          className="mt-4 grid"
          onTouchStart={(event) => {
            touchStart.current = event.touches[0].clientX;
          }}
          onTouchEnd={(event) => {
            if (touchStart.current === null) return;
            const delta = event.changedTouches[0].clientX - touchStart.current;
            touchStart.current = null;
            if (Math.abs(delta) < 40) return;
            go(index + (delta < 0 ? 1 : -1));
          }}
        >
          {HERO_SLIDES.map((slide, position) => (
            <div
              key={slide.key}
              className={cn(
                'col-start-1 row-start-1 transition-[opacity,transform] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]',
                position === index ? 'opacity-100' : 'pointer-events-none translate-y-1 opacity-0'
              )}
              inert={position !== index ? '' : undefined}
              aria-hidden={position !== index}
            >
              <HeroSlide slide={slide} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
