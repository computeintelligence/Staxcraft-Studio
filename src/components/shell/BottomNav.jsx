import { NavLink } from 'react-router-dom';
import { Hammer, Home, Settings, Smartphone } from 'lucide-react';
import { BRAND_ICON_URL } from '@/lib/brand';
import GemIcon from '@/components/shell/GemIcon';
import { cn } from '@/lib/utils';

const ITEMS = [
  { label: 'Home', to: '/', icon: Home, end: true },
  { label: 'Apps', to: '/apps', icon: Smartphone },
  { label: 'Builds', to: '/builds', icon: Hammer },
  { label: 'Settings', to: '/settings', icon: Settings },
];

/**
 * Phones get their own floating navigation bar: the four main destinations
 * either side of a raised convert button, so the most common action is always
 * one thumb away.
 */
export default function BottomNav() {
  return (
    <nav
      aria-label="Mobile navigation"
      className="pointer-events-none fixed inset-x-0 bottom-0 z-40 min-[820px]:hidden"
    >
      <div className="pointer-events-auto mx-3 mb-[calc(env(safe-area-inset-bottom,0px)+10px)] flex items-end justify-between rounded-[26px] border border-white/70 bg-white/70 px-1.5 pb-1.5 pt-2 shadow-[0_24px_50px_-22px_rgba(28,18,72,0.55),0_1px_0_rgba(255,255,255,0.9)_inset] backdrop-blur-2xl backdrop-saturate-150 dark:border-white/10 dark:bg-[#151226]/70">
        {ITEMS.slice(0, 2).map((item) => (
          <NavItem key={item.to} {...item} />
        ))}

        <NavLink
          to="/app/new"
          aria-label="Convert a website to an app"
          className="group flex flex-1 flex-col items-center gap-1"
        >
          {({ isActive }) => (
            <>
              <span
                className={cn(
                  'grid h-12 w-12 -translate-y-4 place-items-center rounded-full bg-[linear-gradient(145deg,#7c5cff,#4f2ed6)] p-[2px] shadow-[0_14px_26px_-10px_rgba(94,60,255,0.75)] ring-4 ring-white transition-transform duration-300 group-active:scale-95 dark:ring-[#151226]',
                  isActive && 'scale-105'
                )}
              >
                <img src={BRAND_ICON_URL} alt="" className="h-full w-full rounded-full object-cover" />
              </span>
              <span className="-mt-3 text-[10px] font-semibold leading-none text-ink-2">Convert</span>
            </>
          )}
        </NavLink>

        {ITEMS.slice(2).map((item) => (
          <NavItem key={item.to} {...item} />
        ))}
      </div>
    </nav>
  );
}

function NavItem({ label, to, icon: Icon, end }) {
  return (
    <NavLink
      to={to}
      end={end}
      aria-label={label}
      className="group flex flex-1 flex-col items-center gap-1 py-0.5 text-ink-3 transition-colors duration-200"
    >
      {({ isActive }) => (
        <>
          <span
            className={cn(
              'grid h-9 w-12 place-items-center rounded-full transition-all duration-300',
              isActive ? 'bg-[linear-gradient(135deg,#f3f0ff,#e8e3ff)] dark:bg-none dark:bg-primary/25' : 'group-active:bg-muted'
            )}
          >
            <GemIcon icon={Icon} active={isActive} className={cn(isActive && 'scale-105')} />
          </span>
          <span className={cn('text-[10px] leading-none', isActive ? 'font-semibold text-primary dark:text-white' : 'font-medium')}>
            {label}
          </span>
        </>
      )}
    </NavLink>
  );
}
