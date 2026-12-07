import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import moment from 'moment';
import { AlertTriangle, Bell, Check, CheckCircle2, Loader2, Plus, Smartphone } from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { useToast } from '@/components/ui/use-toast';
import { base44 } from '@/api/base44Client';
import { useAuth } from '@/lib/AuthContext';
import { cn } from '@/lib/utils';

const seenKey = (userId) => `myapps:notifications:seen:${userId || 'guest'}`;

function readSeen(userId) {
  try {
    return window.localStorage.getItem(seenKey(userId));
  } catch {
    return null;
  }
}

function writeSeen(userId, value) {
  try {
    window.localStorage.setItem(seenKey(userId), value);
  } catch {
    // A private window may refuse storage; the badge simply stays unread.
  }
}

function buildItem(build, kind) {
  const name = build.app_name || 'Untitled app';
  if (kind === 'desktop') {
    const done = build.status === 'success';
    return {
      id: `desktop-${build.id}`,
      tone: done ? 'success' : 'failed',
      title: done ? 'Desktop build ready' : 'Desktop build failed',
      body: done ? `${name} finished compiling — download it from the desktop page.` : `${name} stopped before it finished.`,
      at: build.updated_date || build.created_date,
      href: '/desktop',
    };
  }
  if (build.status === 'success') {
    return {
      id: `build-${build.id}`,
      tone: 'success',
      title: 'Build ready',
      body: `${name} finished building — open Build history to download it.`,
      at: build.updated_date || build.created_date,
      href: `/builds/${build.id}`,
    };
  }
  if (build.status === 'failed') {
    return {
      id: `build-${build.id}`,
      tone: 'failed',
      title: 'Build failed',
      body: `${name} stopped before it finished — the log says why.`,
      at: build.updated_date || build.created_date,
      href: `/builds/${build.id}`,
    };
  }
  return {
    id: `build-${build.id}`,
    tone: 'running',
    title: 'Build started',
    body: `${name} is compiling now.`,
    at: build.created_date,
    href: `/builds/${build.id}`,
  };
}

function appItem(project) {
  return {
    id: `app-${project.id}`,
    tone: 'app',
    title: 'App created',
    body: `${project.app_name || 'Untitled app'} is ready to customise.`,
    at: project.created_date,
    href: `/apps/${project.id}/edit`,
  };
}

const TONE = {
  success: { Icon: CheckCircle2, classes: 'bg-success/12 text-success' },
  failed: { Icon: AlertTriangle, classes: 'bg-destructive/10 text-destructive' },
  running: { Icon: Loader2, classes: 'bg-primary/10 text-primary', spin: true },
  app: { Icon: Plus, classes: 'bg-[#7c6bff]/12 text-[#5b49dd]' },
};

export default function NotificationsMenu({ className }) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [builds, setBuilds] = useState([]);
  const [desktopBuilds, setDesktopBuilds] = useState([]);
  const [projects, setProjects] = useState([]);
  const [seenAt, setSeenAt] = useState(null);
  const [openedAt, setOpenedAt] = useState(null);
  const [loaded, setLoaded] = useState(false);
  const reloadTimer = useRef(null);

  const load = useCallback(async () => {
    try {
      const [buildPage, desktopPage, projectPage] = await Promise.all([
        base44.entities.Build.filter({}, { sort: '-created_date', limit: 12 }),
        base44.entities.DesktopBuild.filter({}, { sort: '-created_date', limit: 6 }),
        base44.entities.Project.filter({}, { sort: '-created_date', limit: 6 }),
      ]);
      setBuilds(buildPage.items || []);
      setDesktopBuilds(desktopPage.items || []);
      setProjects(projectPage.items || []);
    } catch {
      // The bell stays quiet when the records cannot be read.
    } finally {
      setLoaded(true);
    }
  }, []);

  useEffect(() => {
    setSeenAt(readSeen(user?.id));
    load();
  }, [user?.id, load]);

  // First visit: everything already in the history counts as read, so the badge
  // only reports what happened while the user was away.
  useEffect(() => {
    if (!loaded || seenAt) return;
    const now = new Date().toISOString();
    setSeenAt(now);
    writeSeen(user?.id, now);
  }, [loaded, seenAt, user?.id]);

  // Build records update many times per run, so a burst of changes refreshes
  // the list once instead of once per event.
  const scheduleLoad = useCallback(() => {
    if (reloadTimer.current) return;
    reloadTimer.current = setTimeout(() => {
      reloadTimer.current = null;
      load();
    }, 1500);
  }, [load]);

  // Follow new activity live, and tell the user the moment a task finishes.
  useEffect(() => {
    const announce = (record) => {
      const name = record.app_name || 'Your app';
      if (record.status === 'success') {
        toast({ title: 'Build ready', description: `${name} finished building.` });
      } else if (record.status === 'failed') {
        toast({ variant: 'destructive', title: 'Build failed', description: `${name} stopped before it finished.` });
      }
    };
    const offBuild = base44.entities.Build.subscribe((event) => {
      if (event.type === 'update') announce(event.data);
      scheduleLoad();
    });
    const offDesktop = base44.entities.DesktopBuild.subscribe((event) => {
      if (event.type === 'update' && (event.data.status === 'success' || event.data.status === 'failed')) {
        const name = event.data.app_name || 'Your app';
        toast({
          title: event.data.status === 'success' ? 'Desktop build ready' : 'Desktop build failed',
          description: `${name}${event.data.status === 'success' ? ' finished compiling.' : ' stopped before it finished.'}`,
        });
      }
      scheduleLoad();
    });
    return () => {
      offBuild();
      offDesktop();
      if (reloadTimer.current) clearTimeout(reloadTimer.current);
    };
  }, [scheduleLoad, toast]);

  const items = useMemo(() => {
    return [
      ...builds.map((build) => buildItem(build, 'mobile')),
      ...desktopBuilds.map((build) => buildItem(build, 'desktop')),
      ...projects.map(appItem),
    ].sort((a, b) => new Date(b.at || 0) - new Date(a.at || 0));
  }, [builds, desktopBuilds, projects]);

  const seenTime = seenAt ? new Date(seenAt).getTime() : Date.now();
  // While the panel is open the items that were new when it opened stay
  // highlighted; closing the panel marks them read.
  const marker = openedAt ? new Date(openedAt).getTime() : seenTime;
  const unread = items.filter((item) => new Date(item.at || 0).getTime() > seenTime).length;

  const markRead = useCallback(() => {
    const now = new Date().toISOString();
    setSeenAt(now);
    setOpenedAt(now);
    writeSeen(user?.id, now);
  }, [user?.id]);

  const handleOpenChange = (next) => {
    setOpen(next);
    if (next) setOpenedAt(seenAt);
    else markRead();
  };

  return (
    <Popover open={open} onOpenChange={handleOpenChange}>
      <PopoverTrigger asChild>
        <button
          type="button"
          aria-label={unread ? `Notifications, ${unread} unread` : 'Notifications'}
          title="Notifications"
          className={cn(className, 'relative')}
        >
          <Bell className="h-[18px] w-[18px]" strokeWidth={1.7} />
          {unread ? (
            <span className="absolute right-1 top-1 grid h-[15px] min-w-[15px] place-items-center rounded-full bg-[linear-gradient(140deg,#f43f8e,#e11d6f)] px-[3px] text-[8.5px] font-bold leading-none text-white ring-2 ring-white dark:ring-[#151228]">
              {unread > 9 ? '9+' : unread}
            </span>
          ) : null}
        </button>
      </PopoverTrigger>

      <PopoverContent
        align="end"
        sideOffset={10}
        className="w-[330px] overflow-hidden rounded-[22px] border-surface-line bg-popover p-0 shadow-[0_28px_60px_-30px_rgba(24,16,64,0.55)]"
      >
        <div className="flex items-center justify-between gap-2 border-b border-surface-line px-4 py-3">
          <div className="flex items-center gap-2">
            <span className="grid h-7 w-7 place-items-center rounded-[10px] bg-[linear-gradient(140deg,#8b7bff,#5a49dd)] text-white shadow-[0_8px_16px_-12px_rgba(70,50,180,0.8)]">
              <Bell className="h-3.5 w-3.5" strokeWidth={2} />
            </span>
            <p className="text-[13px] font-semibold text-ink">Notifications</p>
          </div>
          {unread ? (
            <button
              type="button"
              onClick={markRead}
              className="inline-flex items-center gap-1 rounded-full px-2 py-1 text-[10.5px] font-semibold text-[#5b49dd] transition-colors hover:bg-accent"
            >
              <Check className="h-3 w-3" strokeWidth={2.4} />
              Mark all read
            </button>
          ) : null}
        </div>

        <div className="max-h-[340px] overflow-y-auto">
          {!loaded ? (
            <div className="flex items-center justify-center py-10 text-ink-3">
              <Loader2 className="h-4 w-4 animate-spin" />
            </div>
          ) : items.length === 0 ? (
            <div className="px-5 py-10 text-center">
              <p className="text-[12.5px] font-semibold text-ink">Nothing yet</p>
              <p className="mx-auto mt-1 max-w-[220px] text-[11px] leading-relaxed text-ink-2">
                Builds and new apps show up here the moment they happen.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-surface-line">
              {items.slice(0, 12).map((item) => {
                const tone = TONE[item.tone] || TONE.app;
                const Icon = tone.Icon;
                const isUnread = new Date(item.at || 0).getTime() > marker;
                return (
                  <li key={item.id}>
                    <Link
                      to={item.href}
                      onClick={() => setOpen(false)}
                      className={cn(
                        'flex gap-2.5 px-4 py-2.5 transition-colors hover:bg-surface-2',
                        isUnread && 'bg-accent/40'
                      )}
                    >
                      <span className={cn('mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-[10px]', tone.classes)}>
                        <Icon className={cn('h-3.5 w-3.5', tone.spin && 'animate-spin')} strokeWidth={2} />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex items-baseline justify-between gap-2">
                          <span className="truncate text-[12px] font-semibold text-ink">{item.title}</span>
                          <span className="shrink-0 text-[10px] font-medium text-ink-3">{moment(item.at).fromNow()}</span>
                        </span>
                        <span className="mt-0.5 block text-[11px] leading-snug text-ink-2">{item.body}</span>
                      </span>
                      {isUnread ? <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#7c6bff]" /> : null}
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <Link
          to="/builds"
          onClick={() => setOpen(false)}
          className="flex items-center justify-center gap-1.5 border-t border-surface-line px-4 py-2.5 text-[11.5px] font-semibold text-[#5b49dd] transition-colors hover:bg-surface-2"
        >
          <Smartphone className="h-3.5 w-3.5" strokeWidth={2} />
          View build history
        </Link>
      </PopoverContent>
    </Popover>
  );
}
