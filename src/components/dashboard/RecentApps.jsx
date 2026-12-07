import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, LayoutGrid, Plus } from 'lucide-react';
import { cn } from '@/lib/utils';
import AppCard from '@/components/dashboard/AppCard';

const TABS = [
  { key: 'all', label: 'All apps' },
  { key: 'mobile', label: 'Mobile' },
  { key: 'tv', label: 'Android TV' },
];

function matches(project, tab) {
  const platforms = project.platforms || [];
  if (tab === 'mobile') return platforms.includes('android') || platforms.includes('ios');
  if (tab === 'tv') return platforms.includes('android_tv');
  return true;
}

export default function RecentApps({ projects, loading }) {
  const [tab, setTab] = useState('all');
  const shown = projects.filter((project) => matches(project, tab)).slice(0, 3);

  return (
    <section className="relative isolate overflow-hidden rounded-[26px] border border-[#241a52]/[0.06] bg-[linear-gradient(150deg,#efe9ff_0%,#f6f3ff_46%,#e9f1ff_100%)] p-4 shadow-[0_1px_0_rgba(255,255,255,0.9)_inset,0_26px_52px_-46px_rgba(60,40,140,0.35)] sm:p-5 dark:border-white/[0.09] dark:bg-[linear-gradient(155deg,rgba(124,92,255,0.2)_0%,rgba(24,21,45,0.94)_52%,rgba(70,130,240,0.12)_100%)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_30px_60px_-50px_rgba(0,0,0,0.9)]">
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -right-16 -top-20 h-44 w-44 rounded-full bg-[radial-gradient(circle,rgba(167,139,250,0.38),transparent_70%)] blur-2xl dark:opacity-60"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -left-12 h-48 w-48 rounded-full bg-[radial-gradient(circle,rgba(147,197,253,0.32),transparent_70%)] blur-2xl dark:opacity-40"
      />

      <div className="relative flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-[12px] bg-white text-[#5b3df5] shadow-[0_10px_22px_-18px_rgba(70,50,180,0.65)] ring-1 ring-inset ring-[#241a52]/[0.06] dark:bg-white/10 dark:text-white/80 dark:ring-white/15">
            <LayoutGrid className="h-4 w-4" strokeWidth={1.9} />
          </span>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h2 className="text-[16.5px] font-semibold tracking-[-0.01em] text-ink">Recent apps</h2>
              {projects.length ? (
                <span className="rounded-full bg-white/85 px-1.5 py-[1px] text-[10.5px] font-semibold text-[#5b4a8f] ring-1 ring-inset ring-[#241a52]/[0.06] dark:bg-white/10 dark:text-white/70 dark:ring-white/15">
                  {projects.length}
                </span>
              ) : null}
            </div>
            <p className="mt-0.5 text-[11.5px] text-ink-2">Everything you have converted, newest first.</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            role="tablist"
            aria-label="Filter recent apps"
            className="flex items-center gap-0.5 rounded-full bg-white/70 p-1 ring-1 ring-inset ring-[#241a52]/[0.05] backdrop-blur-sm dark:bg-white/[0.07] dark:ring-white/10"
          >
            {TABS.map((item) => (
              <button
                key={item.key}
                type="button"
                role="tab"
                aria-selected={tab === item.key}
                onClick={() => setTab(item.key)}
                className={cn(
                  'rounded-full px-3 py-1 text-[11px] transition-colors',
                  tab === item.key
                    ? 'bg-white font-semibold text-ink shadow-[0_2px_8px_-4px_rgba(20,15,60,0.35)] dark:bg-white/20 dark:text-white'
                    : 'font-medium text-ink-3 hover:text-ink'
                )}
              >
                {item.label}
              </button>
            ))}
          </div>

          <Link
            to="/apps"
            className="inline-flex items-center gap-1 rounded-full bg-white/85 px-2.5 py-1.5 text-[11.5px] font-semibold text-[#5b3df5] ring-1 ring-inset ring-[#241a52]/[0.06] transition-colors hover:bg-white dark:bg-white/10 dark:text-white/80 dark:ring-white/15 dark:hover:bg-white/[0.16]"
          >
            View all
            <ArrowRight className="h-3 w-3" strokeWidth={2.4} />
          </Link>
        </div>
      </div>

      {loading ? (
        <div className="relative mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {[0, 1, 2].map((key) => (
            <div key={key} className="animate-pulse rounded-[18px] bg-white/70 p-1.5 dark:bg-white/[0.06]">
              <div className="aspect-[4/5] rounded-[13px] bg-white/80 dark:bg-white/[0.08]" />
              <div className="px-1.5 pb-1 pt-2.5">
                <div className="h-2.5 w-3/4 rounded-full bg-white/90 dark:bg-white/15" />
                <div className="mt-2 h-2 w-1/2 rounded-full bg-white/90 dark:bg-white/15" />
              </div>
            </div>
          ))}
        </div>
      ) : shown.length === 0 ? (
        <div className="relative mt-4 rounded-[20px] border border-dashed border-[#241a52]/[0.12] bg-white/60 px-5 py-10 text-center dark:border-white/15 dark:bg-white/[0.05]">
          <p className="text-[13px] font-semibold text-ink">
            {projects.length === 0 ? 'No apps yet' : 'No apps in this view'}
          </p>
          <p className="mx-auto mt-1 max-w-xs text-[11.5px] leading-relaxed text-ink-2">
            {projects.length === 0
              ? 'Turn your first website into an installable app in a few minutes.'
              : 'Switch back to All apps, or create one with this target.'}
          </p>
          <Link
            to="/app/new"
            className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-primary px-3.5 py-1.5 text-[11.5px] font-semibold text-white"
          >
            <Plus className="h-3.5 w-3.5" strokeWidth={2} />
            Create an app
          </Link>
        </div>
      ) : (
        <div className="relative mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {shown.map((project) => (
            <AppCard key={project.id} project={project} />
          ))}
        </div>
      )}
    </section>
  );
}
