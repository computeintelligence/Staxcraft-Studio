/**
 * Live stock search for the builder's Media panel, backed by Wikimedia
 * Commons — a free API that needs no key and covers millions of photos and
 * videos. Commons files are openly licensed (CC BY, CC BY-SA, public domain),
 * so each result carries the author and licence for the panel to show.
 *
 * Commons is queried straight from the browser (`origin=*` enables CORS);
 * there is no secret to keep server-side.
 */

const COMMONS = 'https://commons.wikimedia.org/w/api.php';
const IMAGE_MIMES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const DEFAULT_QUERY = { images: 'nature landscape', videos: 'aerial' };
const MAX_OFFSET = 10000;
const CACHE_TTL_MS = 5 * 60 * 1000;
const CACHE_LIMIT = 60;

const cache = new Map();

// One pass with a lookup: a chain of replaces would decode "&amp;lt;" twice
// and turn escaped markup into real markup.
const ENTITIES = { nbsp: ' ', amp: '&', quot: '"', '#039': "'", '#39': "'", lt: '<', gt: '>' };

const decodeEntities = (value) =>
  String(value ?? '').replace(/&(nbsp|amp|quot|lt|gt|#0?39);/g, (match, name) => ENTITIES[name] ?? match);

/** extmetadata values are HTML fragments; keep their readable text. */
function meta(extmetadata, key) {
  const raw = String(extmetadata?.[key]?.value ?? '');
  return decodeEntities(raw.replace(/<[^>]*>/g, ' ')).replace(/\s+/g, ' ').trim();
}

function fileTitle(page) {
  const name = String(page?.title || '').replace(/^File:/, '').replace(/\.[a-z0-9]+$/i, '').replace(/_/g, ' ');
  try {
    return decodeURIComponent(name);
  } catch {
    return name;
  }
}

/** Wikimedia appends tracking params to its CDN links. */
function cleanUrl(url) {
  return String(url || '').split('?')[0];
}

/**
 * A thumbnail URL is width-versioned: swap the size segment for another.
 * Wikimedia only renders a fixed set of widths, so callers must pass one of
 * its allowed sizes (500, 640, 800, 1024, 1280, 1920…).
 */
function thumbAt(url, width) {
  return cleanUrl(url).replace(/\/(\d+)px-/, `/${width}px-`);
}

/** The derivative closest to 480p: small enough to load, sharp enough to show. */
function videoSource(derivatives) {
  const files = (derivatives || []).filter((file) => file?.src);
  const webm = files.filter((file) => /webm/i.test(String(file.type || file.src)));
  const pool = webm.length ? webm : files;
  return pool.sort((a, b) => Math.abs((Number(a.width) || 0) - 854) - Math.abs((Number(b.width) || 0) - 854))[0] || null;
}

function toImage(page) {
  const info = page.imageinfo?.[0] || {};
  const extmetadata = info.extmetadata;
  return {
    id: String(page.pageid ?? page.title),
    type: 'image',
    title: fileTitle(page),
    thumbnail: thumbAt(info.thumburl, 500),
    src: cleanUrl(info.thumburl || info.url),
    width: info.width,
    height: info.height,
    credit: meta(extmetadata, 'Artist'),
    license: meta(extmetadata, 'LicenseShortName'),
    creditUrl: info.descriptionurl || '',
  };
}

function toVideo(page) {
  const info = page.videoinfo?.[0] || {};
  const source = videoSource(info.derivatives);
  if (!source) return null;
  const extmetadata = info.extmetadata;
  return {
    id: String(page.pageid ?? page.title),
    type: 'video',
    title: fileTitle(page),
    thumbnail: cleanUrl(info.thumburl),
    src: cleanUrl(source.src),
    width: source.width || info.width,
    height: source.height || info.height,
    duration: Number(info.duration) || 0,
    credit: meta(extmetadata, 'Artist'),
    license: meta(extmetadata, 'LicenseShortName'),
    creditUrl: info.descriptionurl || '',
  };
}

async function fetchCommons({ kind, query, page, perPage }) {
  const videos = kind === 'videos';
  const offset = (page - 1) * perPage;
  if (offset >= MAX_OFFSET) return { results: [], page, hasMore: false, total: 0 };

  const term = `${query.trim() || DEFAULT_QUERY[kind]} ${videos ? 'filetype:video' : 'filetype:bitmap'}`;
  const params = new URLSearchParams({
    action: 'query',
    format: 'json',
    formatversion: '2',
    generator: 'search',
    gsrsearch: term,
    gsrnamespace: '6',
    gsrlimit: String(perPage),
    gsroffset: String(offset),
    gsrinfo: 'totalhits',
    origin: '*',
  });

  if (videos) {
    params.set('prop', 'videoinfo');
    params.set('viprop', 'url|size|derivatives|extmetadata');
    params.set('viurlwidth', '640');
  } else {
    params.set('prop', 'imageinfo');
    params.set('iiprop', 'url|size|mime|extmetadata');
    params.set('iiurlwidth', '1280');
  }

  const response = await fetch(`${COMMONS}?${params.toString()}`);
  if (!response.ok) throw new Error(`Stock search failed (${response.status})`);

  const data = await response.json();
  const pages = data?.query?.pages || [];

  // videoinfo does not report a mime type; a playable derivative is the test.
  const results = pages
    .filter((item) => (videos ? true : IMAGE_MIMES.has(item?.imageinfo?.[0]?.mime)))
    .map(videos ? toVideo : toImage)
    .filter(Boolean);

  const total = Number(data?.query?.searchinfo?.totalhits) || 0;
  return {
    results,
    page,
    total,
    hasMore: offset + perPage < Math.min(total, MAX_OFFSET),
  };
}

/**
 * Search free stock photos or videos. Throws an Error with `code: 'error'`
 * when Commons cannot be reached, so the panel can fall back to its bundled
 * sample library.
 */
export async function searchStockMedia({ type = 'images', query = '', page = 1, perPage = 24 } = {}) {
  const kind = type === 'videos' ? 'videos' : 'images';
  const key = `${kind}|${query.trim()}|${page}|${perPage}`;

  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < CACHE_TTL_MS) return hit.data;

  try {
    const data = await fetchCommons({ kind, query, page, perPage });
    cache.set(key, { at: Date.now(), data });
    if (cache.size > CACHE_LIMIT) cache.delete(cache.keys().next().value);
    return data;
  } catch {
    const failure = new Error('Stock search is unavailable right now.');
    failure.code = 'error';
    throw failure;
  }
}
