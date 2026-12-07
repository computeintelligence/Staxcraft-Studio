import { Menu, Moon, Sun } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useTheme } from '@/components/ThemeProvider';
import ShellSearch from '@/components/shell/ShellSearch';
import UserMenu from '@/components/shell/UserMenu';
import NotificationsMenu from '@/components/shell/NotificationsMenu';

const ICON_BUTTON =
  'grid h-10 w-10 place-items-center rounded-full border border-white/80 bg-[linear-gradient(180deg,rgba(255,255,255,0.95),rgba(255,255,255,0.6))] text-ink-2 shadow-[0_1px_0_rgba(255,255,255,0.9)_inset,0_10px_20px_-16px_rgba(24,16,64,0.55)] backdrop-blur transition-all duration-200 hover:-translate-y-px hover:border-primary/25 hover:text-primary hover:shadow-[0_1px_0_rgba(255,255,255,0.95)_inset,0_14px_26px_-16px_rgba(70,50,180,0.55)] dark:border-white/10 dark:bg-none dark:bg-white/[0.06] dark:text-white/70 dark:shadow-[0_1px_0_rgba(255,255,255,0.06)_inset] dark:hover:border-white/20 dark:hover:bg-white/[0.12] dark:hover:text-white';

function ThemeButton({ className }) {
  const { theme, toggleTheme } = useTheme();
  const dark = theme === 'dark';
  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
      title={dark ? 'Light mode' : 'Dark mode'}
      className={cn(ICON_BUTTON, className)}
    >
      {dark ? <Sun className="h-[18px] w-[18px]" strokeWidth={1.7} /> : <Moon className="h-[18px] w-[18px]" strokeWidth={1.7} />}
    </button>
  );
}

export default function TopBar({ onOpenMenu }) {
  return (
    <header className="relative z-20 flex shrink-0 items-center gap-2.5 bg-[linear-gradient(180deg,rgba(255,255,255,0.86),rgba(247,243,255,0.42))] px-4 pb-2.5 pt-4 backdrop-blur-xl sm:px-6 lg:px-7 dark:bg-[linear-gradient(180deg,rgba(255,255,255,0.055),rgba(255,255,255,0.012))]">
      {/* soft lavender bloom + gradient hairline instead of a hard rule */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -top-14 right-16 h-32 w-32 rounded-full bg-[#c9b8ff]/35 blur-3xl dark:bg-[#7c5cff]/20"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-[linear-gradient(90deg,transparent,rgba(91,73,221,0.18),rgba(236,72,153,0.12),transparent)] dark:bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.14),transparent)]"
      />

      <button
        type="button"
        onClick={onOpenMenu}
        aria-label="Open navigation menu"
        className={cn(ICON_BUTTON, 'relative shrink-0 min-[820px]:hidden')}
      >
        <Menu className="h-[18px] w-[18px]" strokeWidth={1.7} />
      </button>

      <div className="relative min-w-0 flex-1">
        <ShellSearch />
      </div>

      <div className="relative flex shrink-0 items-center gap-2">
        <ThemeButton className="hidden sm:grid" />
        <NotificationsMenu className={cn(ICON_BUTTON, 'h-9 w-9 sm:h-10 sm:w-10')} />
        <UserMenu />
      </div>
    </header>
  );
}
