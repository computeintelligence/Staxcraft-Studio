import { useEffect, useRef, useState } from 'react';
import { Film, Image as ImageIcon, Loader2, Search } from 'lucide-react';
import { STOCK_IMAGES, STOCK_VIDEOS, matchesStockQuery, mixkitPosterUrl, mixkitVideoUrl, unsplashUrl } from '@/lib/stockMedia';
import { searchStockMedia } from '@/lib/stockSearch';
import { cn } from '@/lib/utils';

const TYPES = [
  { id: 'images', label: 'Images', icon: ImageIcon },
  { id: 'videos', label: 'Videos', icon: Film },
];

const CATEGORIES = [
  { label: 'Nature', query: 'nature' },
  { label: 'Business', query: 'business' },
  { label: 'People', query: 'people' },
  { label: 'Technology', query: 'technology' },
  { label: 'Food', query: 'food' },
  { label: 'Travel', query: 'travel' },
  { label: 'Fashion', query: 'fashion' },
  { label: 'Fitness', query: 'fitness' },
  { label: 'Interiors', query: 'interior' },
  { label: 'Abstract', query: 'abstract' },
];

const IMAGE_STYLE = 'display:block;width:100%;height:auto;border-radius:16px';
const VIDEO_STYLE = 'display:block;width:100%;height:auto;border-radius:16px;background:#000';

function escapeAttr(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;');
}

function duration(seconds) {
  const total = Math.max(0, Math.round(Number(seconds) || 0));
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`;
}

/** The bundled sample library, shaped like a stock search result. */
function sampleResults(kind, query) {
  const source = kind === 'images' ? STOCK_IMAGES : STOCK_VIDEOS;
  return source
    .filter((item) => matchesStockQuery(item, query))
    .map((item) => ({
      id: item.id,
      type: kind === 'images' ? 'image' : 'video',
      title: item.title,
      thumbnail: kind === 'images' ? unsplashUrl(item.id, 400) : mixkitPosterUrl(item.id),
      src: kind === 'images' ? unsplashUrl(item.id, 1200) : mixkitVideoUrl(item.id),
    }));
}

/**
 * Stock library search. Results come live from Wikimedia Commons (photos and
 * videos, no API key); the bundled sample library stands in when the API cannot
 * be reached. Clicking an item inserts it at the end of the page, or swaps the
 * source of the image/video selected on the canvas.
 */
export default function StockMediaPanel({ editor }) {
  const [kind, setKind] = useState('images');
  const [query, setQuery] = useState('');
  const [items, setItems] = useState([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState('');
  const [sample, setSample] = useState(false);
  const [reload, setReload] = useState(0);
  const requestRef = useRef(0);

  useEffect(() => {
    const request = requestRef.current + 1;
    requestRef.current = request;
    setLoading(true);
    setError('');

    const timer = setTimeout(async () => {
      try {
        const data = await searchStockMedia({ type: kind, query: query.trim(), page: 1, perPage: 24 });
        if (requestRef.current !== request) return;
        setItems(data.results);
        setPage(1);
        setHasMore(data.hasMore);
        setSample(false);
      } catch {
        if (requestRef.current !== request) return;
        // Offline or rate-limited: keep the panel usable with the bundled set.
        setItems(sampleResults(kind, query));
        setHasMore(false);
        setSample(true);
      } finally {
        if (requestRef.current === request) setLoading(false);
      }
    }, 350);

    return () => clearTimeout(timer);
  }, [kind, query, reload]);

  const loadMore = async () => {
    if (loadingMore || !hasMore) return;
    setLoadingMore(true);
    try {
      const next = page + 1;
      const data = await searchStockMedia({ type: kind, query: query.trim(), page: next, perPage: 24 });
      setItems((previous) => [...previous, ...data.results]);
      setPage(next);
      setHasMore(data.hasMore);
    } catch (failure) {
      setError(failure.message);
    } finally {
      setLoadingMore(false);
    }
  };

  const insert = (item) => {
    if (!editor) return;
    const selected = editor.getSelected();

    if (item.type === 'video') {
      if (selected && selected.is('video')) {
        selected.set({ src: item.src, poster: item.thumbnail });
        return;
      }
      const added = editor.addComponents(
        `<video src="${escapeAttr(item.src)}" poster="${escapeAttr(item.thumbnail)}" controls playsinline preload="metadata" style="${VIDEO_STYLE}"></video>`
      );
      if (added?.length) editor.select(added[0]);
      return;
    }

    if (selected && selected.is('image')) {
      selected.set('src', item.src);
      return;
    }
    const added = editor.addComponents(
      `<img src="${escapeAttr(item.src)}" alt="${escapeAttr(item.title)}" style="${IMAGE_STYLE}" />`
    );
    if (added?.length) editor.select(added[0]);
  };

  const activeCategory = CATEGORIES.find((category) => category.query === query.trim().toLowerCase())?.query || 'All';

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="shrink-0 px-3 pb-2">
        <div className="relative">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-3" />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search free photos and videos"
            aria-label="Search stock media"
            className="w-full rounded-xl border border-line bg-glass-2 py-2 pl-8 pr-3 text-[12px] text-ink placeholder:text-ink-3 focus:border-primary/40 focus:outline-none"
          />
        </div>
      </div>

      <div className="shrink-0 px-3 pb-2">
        <div className="grid grid-cols-2 gap-1 rounded-xl bg-muted p-1">
          {TYPES.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setKind(id)}
              aria-pressed={kind === id}
              className={cn(
                'inline-flex items-center justify-center gap-1.5 rounded-lg px-2 py-1.5 text-[11.5px] font-semibold transition',
                kind === id ? 'bg-surface text-primary shadow-sm' : 'text-ink-3 hover:text-ink'
              )}
            >
              <Icon className="h-3.5 w-3.5" />
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="slim-scroll shrink-0 overflow-x-auto px-3 pb-2">
        <div className="flex w-max gap-1">
          <button
            type="button"
            onClick={() => setQuery('')}
            aria-pressed={activeCategory === 'All'}
            className={cn(
              'rounded-full border px-2.5 py-1 text-[10.5px] font-semibold transition',
              activeCategory === 'All'
                ? 'border-primary/40 bg-primary/10 text-primary'
                : 'border-line bg-glass-2 text-ink-3 hover:text-ink'
            )}
          >
            All
          </button>
          {CATEGORIES.map((category) => (
            <button
              key={category.label}
              type="button"
              onClick={() => setQuery(category.query)}
              aria-pressed={activeCategory === category.query}
              className={cn(
                'rounded-full border px-2.5 py-1 text-[10.5px] font-semibold transition',
                activeCategory === category.query
                  ? 'border-primary/40 bg-primary/10 text-primary'
                  : 'border-line bg-glass-2 text-ink-3 hover:text-ink'
              )}
            >
              {category.label}
            </button>
          ))}
        </div>
      </div>

      {sample ? (
        <div className="shrink-0 px-3 pb-2">
          <p className="rounded-xl border border-line bg-glass-2 px-2.5 py-2 text-[10px] leading-relaxed text-ink-3">
            Live search is unavailable right now, so this is the sample library.{' '}
            <button
              type="button"
              onClick={() => setReload((value) => value + 1)}
              className="font-semibold text-ink-3 underline decoration-line underline-offset-2 hover:text-primary"
            >
              Try again
            </button>
          </p>
        </div>
      ) : null}

      <div className="slim-scroll min-h-0 flex-1 overflow-y-auto px-3 pb-3">
        {loading && items.length === 0 ? (
          <div className="grid place-items-center py-12 text-ink-3">
            <Loader2 className="h-5 w-5 animate-spin" />
            <p className="mt-2 text-[11px] font-semibold">Searching stock media…</p>
          </div>
        ) : error ? (
          <div className="mt-4 rounded-xl border border-dashed border-line px-4 py-8 text-center">
            <p className="text-[12px] font-semibold text-ink">{error}</p>
            <button
              type="button"
              onClick={() => setReload((value) => value + 1)}
              className="mt-3 rounded-lg border border-line bg-glass-2 px-3 py-1.5 text-[11px] font-semibold text-ink transition hover:border-primary/40 hover:text-primary"
            >
              Try again
            </button>
          </div>
        ) : items.length === 0 ? (
          <div className="mt-4 rounded-xl border border-dashed border-line px-4 py-9 text-center">
            <ImageIcon className="mx-auto h-5 w-5 text-ink-3" />
            <p className="mt-2 text-[12px] font-semibold text-ink">No stock media found</p>
            <p className="mt-1 text-[11px] leading-relaxed text-ink-3">
              Try another search or pick a different category.
            </p>
          </div>
        ) : (
          <>
            <div className={cn('grid grid-cols-2 gap-2', loading && 'opacity-60')}>
              {items.map((item) => (
                <button
                  key={`${item.type}-${item.id}`}
                  type="button"
                  onClick={() => insert(item)}
                  title={`Insert ${item.title}`}
                  className={cn(
                    'group relative aspect-square overflow-hidden rounded-xl border border-line bg-glass-2',
                    'transition hover:border-primary/50 hover:shadow-[0_12px_26px_-20px_rgba(40,30,100,0.7)]'
                  )}
                >
                  <img
                    src={item.thumbnail || item.src}
                    alt={item.title}
                    className="h-full w-full object-cover"
                    loading="lazy"
                  />
                  {item.type === 'video' ? (
                    <>
                      <span className="absolute left-1.5 top-1.5 grid h-5 w-5 place-items-center rounded-full bg-black/55 text-white">
                        <Film className="h-3 w-3" />
                      </span>
                      {item.duration ? (
                        <span className="absolute right-1.5 top-1.5 rounded bg-black/60 px-1 py-0.5 text-[9px] font-semibold text-white">
                          {duration(item.duration)}
                        </span>
                      ) : null}
                    </>
                  ) : null}
                  <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 to-transparent px-2 py-1.5 text-left opacity-0 transition group-hover:opacity-100">
                    <span className="block text-[9.5px] font-semibold text-white">Insert</span>
                    {item.credit ? (
                      <span className="block truncate text-[8.5px] text-white/75">{item.credit}</span>
                    ) : null}
                  </span>
                </button>
              ))}
            </div>
            {hasMore ? (
              <button
                type="button"
                onClick={loadMore}
                disabled={loadingMore}
                className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-line bg-glass-2 px-3 py-2 text-[11px] font-semibold text-ink transition hover:border-primary/40 hover:text-primary disabled:opacity-60"
              >
                {loadingMore ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null}
                {loadingMore ? 'Loading…' : 'Load more'}
              </button>
            ) : null}
          </>
        )}
      </div>

      <div className="shrink-0 border-t border-line px-3 py-2">
        <p className="text-[10px] leading-relaxed text-ink-3">
          {sample ? 'Sample photos from Unsplash and videos from Mixkit.' : 'Free photos and videos from '}
          {sample ? null : (
            <a
              href="https://commons.wikimedia.org"
              target="_blank"
              rel="noreferrer"
              className="font-semibold text-ink-3 underline decoration-line underline-offset-2 hover:text-primary"
            >
              Wikimedia Commons
            </a>
          )}
          {sample ? null : ' — check the credit and licence before publishing.'} Click one to add it.
        </p>
      </div>
    </div>
  );
}
