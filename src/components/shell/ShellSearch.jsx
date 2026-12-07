import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, SlidersHorizontal, Smartphone, Hammer } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { cn } from '@/lib/utils';

const SCOPES = [
  { key: 'all', label: 'Everything' },
  { key: 'apps', label: 'Apps' },
  { key: 'builds', label: 'Builds' },
];

const SORTS = [
  { key: 'recent', label: 'Newest' },
  { key: 'name', label: 'A–Z' },
];

/** Searches the user's own apps and builds, then opens the matching record. */
export default function ShellSearch() {
  const navigate = useNavigate();
  const [term, setTerm] = useState('');
  const [apps, setApps] = useState(null);
  const [builds, setBuilds] = useState([]);
  const [open, setOpen] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [scope, setScope] = useState('all');
  const [sort, setSort] = useState('recent');
  const box = useRef(null);

  const load = async () => {
    if (apps !== null) return;
    try {
      const [appPage, buildPage] = await Promise.all([
        base44.entities.Project.filter({}, { sort: '-created_date', limit: 60 }),
        base44.entities.Build.filter({}, { sort: '-created_date', limit: 40 }),
      ]);
      setApps(appPage.items);
      setBuilds(buildPage.items);
    } catch {
      setApps([]);
      setBuilds([]);
    }
  };

  useEffect(() => {
    const close = (event) => {
      if (box.current && !box.current.contains(event.target)) {
        setOpen(false);
        setFiltersOpen(false);
      }
    };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);

  const query = term.trim().toLowerCase();
  const filtered = scope !== 'all' || sort !== 'recent';
  const byName = (a, b) => String(a.app_name || '').localeCompare(String(b.app_name || ''));

  const appMatches =
    query && apps && scope !== 'builds'
      ? apps
          .filter((app) => String(app.app_name || '').toLowerCase().includes(query))
          .sort(sort === 'name' ? byName : undefined)
          .slice(0, 4)
      : [];
  const buildMatches =
    query && apps && scope !== 'apps'
      ? builds
          .filter(
            (build) =>
              String(build.app_name || '').toLowerCase().includes(query) ||
              String(build.platform || '').toLowerCase().includes(query)
          )
          .sort(sort === 'name' ? byName : undefined)
          .slice(0, 3)
      : [];
  const empty = Boolean(query) && apps !== null && appMatches.length === 0 && buildMatches.length === 0;
  const panelOpen = open || filtersOpen;

  const go = (to) => {
    setOpen(false);
    setFiltersOpen(false);
    setTerm('');
    navigate(to);
  };

  const submit = (event) => {
    event.preventDefault();
    const first = scope === 'builds' ? null : appMatches[0];
    if (first) return go(`/apps/${first.id}/edit`);
    const build = buildMatches[0];
    if (build) return go(`/builds/${build.id}`);
    if (query) navigate('/apps');
  };

  const resetFilters = () => {
    setScope('all');
    setSort('recent');
  };

  const chip = (active) =>
    cn(
      'rounded-full px-2.5 py-1 text-[11px] transition-colors',
      active
        ? 'bg-accent font-semibold text-accent-foreground ring-1 ring-inset ring-primary/25'
        : 'font-medium text-ink-2 hover:bg-muted hover:text-ink'
    );

  return (
    <div ref={box} className="relative w-full max-w-[420px]">
      <form
        onSubmit={submit}
        className="flex items-center gap-2.5 rounded-full bg-[hsl(var(--surface))] px-4 py-2.5 text-[13px] text-ink-3 ring-1 ring-inset ring-surface-line/80 shadow-[0_1px_0_rgba(255,255,255,0.7)_inset,0_12px_26px_-22px_rgba(20,15,60,0.5)] transition-colors focus-within:ring-primary/35"
      >
        <Search className="h-[17px] w-[17px] shrink-0" strokeWidth={1.8} />
        <input
          value={term}
          onFocus={load}
          onChange={(event) => {
            setTerm(event.target.value);
            setOpen(true);
          }}
          placeholder="Search apps, builds…"
          aria-label="Search apps and builds"
          className="min-w-0 flex-1 border-0 bg-transparent text-[13px] text-ink outline-none"
        />
        <button
          type="button"
          onClick={() => {
            load();
            setFiltersOpen((value) => !value);
          }}
          aria-label="Search filters"
          aria-expanded={filtersOpen}
          title="Search filters"
          className={cn(
            'relative grid h-6 w-6 shrink-0 place-items-center rounded-full transition-colors hover:bg-muted hover:text-ink',
            (filtersOpen || filtered) && 'text-primary'
          )}
        >
          <SlidersHorizontal className="h-[15px] w-[15px]" strokeWidth={1.8} />
          {filtered ? (
            <span
              className="absolute right-0 top-0 h-1.5 w-1.5 rounded-full bg-primary ring-2 ring-surface"
              aria-hidden="true"
            />
          ) : null}
        </button>
      </form>

      {panelOpen ? (
        <div className="absolute left-0 right-0 top-[calc(100%+8px)] z-40 overflow-hidden rounded-[20px] border border-surface-line bg-[hsl(var(--surface))] shadow-[0_24px_50px_-24px_rgba(20,15,50,0.45)]">
          {filtersOpen ? (
            <div className="border-b border-surface-line px-3.5 py-3">
              <div className="flex items-center justify-between gap-2">
                <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-ink-3">Filters</p>
                {filtered ? (
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="text-[10.5px] font-semibold text-primary transition-colors hover:underline"
                  >
                    Reset
                  </button>
                ) : null}
              </div>
              <div className="mt-2 flex flex-wrap items-center gap-1">
                <span className="mr-1 text-[10.5px] font-medium text-ink-3">Show</span>
                {SCOPES.map((option) => (
                  <button
                    key={option.key}
                    type="button"
                    onClick={() => setScope(option.key)}
                    aria-pressed={scope === option.key}
                    className={chip(scope === option.key)}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
              <div className="mt-1.5 flex flex-wrap items-center gap-1">
                <span className="mr-1 text-[10.5px] font-medium text-ink-3">Sort</span>
                {SORTS.map((option) => (
                  <button
                    key={option.key}
                    type="button"
                    onClick={() => setSort(option.key)}
                    aria-pressed={sort === option.key}
                    className={chip(sort === option.key)}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          {query ? (
            empty ? (
              <p className="px-4 py-3 text-[12.5px] text-ink-2">
                Nothing matches “{term}”{scope === 'apps' ? ' in apps' : scope === 'builds' ? ' in builds' : ''}.
              </p>
            ) : (
              <ul className="max-h-[320px] overflow-y-auto py-1.5">
                {appMatches.map((app) => (
                  <li key={app.id}>
                    <button
                      type="button"
                      onClick={() => go(`/apps/${app.id}/edit`)}
                      className="flex w-full items-center gap-2.5 px-3.5 py-2 text-left transition-colors hover:bg-muted"
                    >
                      <Smartphone className="h-4 w-4 shrink-0 text-ink-3" strokeWidth={1.7} />
                      <span className="min-w-0 flex-1 truncate text-[12.5px] font-medium text-ink">{app.app_name}</span>
                      <span className="shrink-0 text-[10.5px] uppercase tracking-[0.08em] text-ink-3">App</span>
                    </button>
                  </li>
                ))}
                {buildMatches.map((build) => (
                  <li key={build.id}>
                    <button
                      type="button"
                      onClick={() => go(`/builds/${build.id}`)}
                      className="flex w-full items-center gap-2.5 px-3.5 py-2 text-left transition-colors hover:bg-muted"
                    >
                      <Hammer className="h-4 w-4 shrink-0 text-ink-3" strokeWidth={1.7} />
                      <span className="min-w-0 flex-1 truncate text-[12.5px] font-medium text-ink">
                        {build.app_name || 'Untitled app'}
                      </span>
                      <span className="shrink-0 text-[10.5px] uppercase tracking-[0.08em] text-ink-3">Build</span>
                    </button>
                  </li>
                ))}
                {apps === null ? <li className="px-4 py-3 text-[12.5px] text-ink-2">Searching…</li> : null}
              </ul>
            )
          ) : filtersOpen ? (
            <p className="px-4 py-2.5 text-[11.5px] text-ink-2">Type above to search with these filters.</p>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
