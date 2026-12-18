import { NavLink } from 'react-router-dom';
import {
  Code2,
  LayoutGrid,
  Smartphone,
  Monitor,
  Hammer,
  CreditCard,
  Settings,
  ChevronLeft,
  HelpCircle,
  Globe,
  Blocks,
  ShieldCheck,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import AIBuilderIcon from '@/components/AIBuilderIcon';
import GemIcon from '@/components/shell/GemIcon';
import { BRAND_ICON_URL, BRAND_LOGO_URL } from '@/lib/brand';
import { useAuth } from '@/lib/AuthContext';
import { canUseBuilders } from '@/lib/access';
import { isFreePlan } from '@/lib/plan';

const NAV_GROUPS = [
  {
    label: 'Main',
    items: [
      { label: 'Dashboard', to: '/', icon: LayoutGrid, end: true },
      { label: 'My Apps', to: '/apps', icon: Smartphone },
      { label: 'AI Builder', to: '/ai', icon: AIBuilderIcon, ownerOnly: true },
      { label: 'App Builder', to: '/builder', icon: Blocks, ownerOnly: true },
      { label: 'Build History', to: '/builds', icon: Hammer },
    ],
  },
  {
    label: 'Account',
    items: [
      { label: 'Plans', to: '/pricing', icon: CreditCard },
      { label: 'Security', to: '/security', icon: ShieldCheck, ownerOnly: true },
      { label: 'Settings', to: '/settings', icon: Settings },
    ],
  },
];

const QUICK_START = [
  { label: 'Website to app', to: '/app/new', icon: Globe },
  { label: 'Codebase upload', to: '/codebase', icon: Code2 },
  { label: 'Desktop converter', to: '/desktop', icon: Monitor },
];

export default function Sidebar({ collapsed = false, drawer = false, canToggle = false, onToggle, onNavigate }) {
  const { user } = useAuth();
  const isCollapsed = drawer ? false : collapsed;
  const buildersVisible = canUseBuilders(user);

  return (
    <div className="flex h-full w-full flex-col bg-side px-3.5 py-5 min-[820px]:border-r min-[820px]:border-surface-line">
      <div className={cn('flex items-center', isCollapsed ? 'justify-center' : 'justify-between gap-2')}>
        <NavLink
          to="/"
          onClick={onNavigate}
          className="flex min-w-0 items-center gap-2.5"
          aria-label="staxcraft studio home"
        >
          {isCollapsed ? (
            <img
              src={BRAND_ICON_URL}
              alt="staxcraft studio"
              width={36}
              height={36}
              className="h-9 w-9 shrink-0 rounded-[11px] object-cover"
            />
          ) : (
            <img
              src={BRAND_LOGO_URL}
              alt="staxcraft studio"
              className="h-10 w-auto shrink-0 rounded-[10px] dark:[filter:invert(1)_hue-rotate(180deg)]"
            />
          )}
        </NavLink>

        {canToggle && !isCollapsed ? (
          <button
            type="button"
            onClick={onToggle}
            aria-label="Collapse sidebar"
            aria-expanded="true"
            className="grid h-7 w-7 shrink-0 place-items-center rounded-full text-ink-3 transition-colors hover:bg-muted hover:text-ink"
          >
            <ChevronLeft className="h-4 w-4" strokeWidth={1.8} />
          </button>
        ) : null}
      </div>

      {canToggle && isCollapsed ? (
        <button
          type="button"
          onClick={onToggle}
          aria-label="Expand sidebar"
          aria-expanded="false"
          className="mx-auto mt-3 grid h-7 w-9 place-items-center rounded-full text-ink-3 transition-colors hover:bg-muted hover:text-ink"
        >
          <ChevronLeft className="h-4 w-4 rotate-180" strokeWidth={1.8} />
        </button>
      ) : null}

      <nav
        className={cn('mt-6 flex min-h-0 flex-1 flex-col gap-0.5 overflow-y-auto hide-scrollbar', isCollapsed && 'mt-5')}
        aria-label="Main navigation"
      >
        {NAV_GROUPS.map((group, index) => (
          <div key={group.label} className={cn(index > 0 && 'mt-5', isCollapsed && index > 0 && 'mt-4')}>
            {isCollapsed ? (
              <span className="mx-auto mb-2 block h-px w-6 bg-surface-line" aria-hidden="true" />
            ) : (
              <p className="mb-2 px-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-3">{group.label}</p>
            )}
            <div className="flex flex-col gap-0.5">
              {group.items.filter((item) => buildersVisible || !item.ownerOnly).map(({ label, to, icon: Icon, end }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={end}
                  onClick={onNavigate}
                  title={isCollapsed ? label : undefined}
                  aria-label={label}
                  className={({ isActive }) =>
                    cn(
                      'group relative flex items-center gap-2.5 whitespace-nowrap rounded-[12px] px-2.5 py-[7px] text-[13.5px] font-medium transition-all duration-200',
                      isCollapsed && 'justify-center px-0 py-2.5',
                      isActive
                        ? 'bg-[linear-gradient(135deg,#f3f0ff,#e8e3ff)] font-semibold text-ink shadow-[0_1px_0_rgba(255,255,255,0.75)_inset,0_10px_22px_-18px_rgba(70,50,180,0.55)] ring-1 ring-inset ring-[#dcd5ff]/70 dark:bg-none dark:bg-primary/20 dark:text-white dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] dark:ring-primary/30'
                        : 'text-ink-2 hover:bg-white/60 hover:text-ink dark:hover:bg-white/[0.05]'
                    )
                  }
                >
                  {({ isActive }) => (
                    <>
                      {Icon === AIBuilderIcon ? (
                        <AIBuilderIcon className="h-[26px] w-[26px] shrink-0" />
                      ) : (
                        <GemIcon icon={Icon} active={isActive} />
                      )}
                      {isCollapsed ? null : <span className="truncate">{label}</span>}
                    </>
                  )}
                </NavLink>
              ))}
            </div>
          </div>
        ))}

        <div className={cn('mt-5', isCollapsed && 'mt-4')}>
          {isCollapsed ? (
            <span className="mx-auto mb-2 block h-px w-6 bg-surface-line" aria-hidden="true" />
          ) : (
            <p className="mb-2 px-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-3">Quick start</p>
          )}
          <div className="flex flex-col gap-0.5">
            {QUICK_START.map(({ label, to, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                onClick={onNavigate}
                title={isCollapsed ? label : undefined}
                aria-label={label}
                className={cn(
                  'flex items-center gap-2.5 rounded-[11px] px-1.5 py-1.5 text-[12.5px] text-ink-2 transition-colors hover:bg-muted hover:text-ink',
                  isCollapsed && 'justify-center px-0'
                )}
              >
                <GemIcon icon={Icon} size="sm" active />
                {isCollapsed ? null : <span className="truncate">{label}</span>}
              </NavLink>
            ))}
          </div>
        </div>
      </nav>

      <div className="mt-auto pt-3">
        {isCollapsed ? null : (
          <p className="mb-2 px-1 text-[10.5px] font-medium text-ink-3">
            {isFreePlan(user) ? 'Free plan · Watermark included' : 'Pro plan · Lifetime'}
          </p>
        )}
        <NavLink
          to="/settings"
          onClick={onNavigate}
          title={isCollapsed ? 'Need Help?' : undefined}
          aria-label="Need Help?"
          className={cn(
            'flex items-center justify-center gap-2 rounded-[11px] bg-[#efeffd] px-3 py-2.5 text-[12.5px] font-semibold text-primary transition-colors hover:bg-[#e6e5fc] dark:bg-primary/15',
            isCollapsed && 'px-0'
          )}
        >
          <GemIcon icon={HelpCircle} size="sm" active />
          {isCollapsed ? null : <span>Need Help?</span>}
        </NavLink>
      </div>
    </div>
  );
}
