import { useEffect, useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Sheet, SheetContent, SheetTitle } from '@/components/ui/sheet';
import Sidebar from '@/components/shell/Sidebar';
import TopBar from '@/components/shell/TopBar';
import BottomNav from '@/components/shell/BottomNav';

const COLLAPSE_KEY = 'myapps-sidebar-collapsed-v2';
const COMPACT_BREAKPOINT = 1120;

function readCollapsed() {
  try {
    return localStorage.getItem(COLLAPSE_KEY) === '1';
  } catch {
    return false;
  }
}

/** Below this width the sidebar becomes an icon rail so the dashboard keeps its columns. */
function useWideLayout() {
  const [wide, setWide] = useState(() => window.matchMedia(`(min-width: ${COMPACT_BREAKPOINT}px)`).matches);

  useEffect(() => {
    const mql = window.matchMedia(`(min-width: ${COMPACT_BREAKPOINT}px)`);
    const onChange = (event) => setWide(event.matches);
    mql.addEventListener('change', onChange);
    setWide(mql.matches);
    return () => mql.removeEventListener('change', onChange);
  }, []);

  return wide;
}

export default function AppLayout() {
  const [collapsed, setCollapsed] = useState(readCollapsed);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const wide = useWideLayout();
  const isCollapsed = collapsed || !wide;

  useEffect(() => {
    try {
      localStorage.setItem(COLLAPSE_KEY, collapsed ? '1' : '0');
    } catch {
      /* storage can be unavailable; the preference just is not remembered */
    }
  }, [collapsed]);

  return (
    <div className="app-desk relative flex h-[100dvh] flex-col overflow-hidden p-0 pb-[env(safe-area-inset-bottom,0px)] pt-[env(safe-area-inset-top,0px)]">
      <span className="desk-stars pointer-events-none absolute inset-0" aria-hidden="true" />

      <div className="relative flex min-h-0 w-full flex-1 overflow-hidden app-canvas rounded-none border-0 bg-surface shadow-none">
        <aside
          className={
            'relative z-10 hidden h-full shrink-0 overflow-hidden transition-[width] duration-300 min-[820px]:block ' +
            (isCollapsed ? 'w-[78px]' : 'w-[252px]')
          }
        >
          <Sidebar
            collapsed={isCollapsed}
            canToggle={wide}
            onToggle={() => setCollapsed((value) => !value)}
          />
        </aside>

        <main className="relative z-[1] flex h-full min-w-0 flex-1 flex-col overflow-hidden">
          <TopBar onOpenMenu={() => setDrawerOpen(true)} />
          <div
            id="app-scroll"
            className="slim-scroll min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pb-28 sm:px-6 lg:px-7 min-[820px]:pb-8"
          >
            <Outlet />
          </div>
        </main>
      </div>

      <BottomNav />

      <Sheet open={drawerOpen} onOpenChange={setDrawerOpen}>
        <SheetContent side="left" className="w-[280px] border-surface-line bg-surface p-0">
          <SheetTitle className="sr-only">Navigation menu</SheetTitle>
          <Sidebar drawer onNavigate={() => setDrawerOpen(false)} />
        </SheetContent>
      </Sheet>
    </div>
  );
}
