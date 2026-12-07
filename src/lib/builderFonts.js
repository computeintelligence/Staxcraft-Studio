/**
 * The font catalogue behind the builder's typography picker.
 *
 * Every family is served by Google Fonts, so a page only downloads the files it
 * actually renders: the stylesheet lists all of them, the browser fetches the
 * woff2 for the families in use. "Premium" is a curated set of editorial and
 * display faces shown first in the picker, not a paid tier — it keeps the most
 * expressive families one click away.
 */

const font = (name, category) => ({ name, category });

const PREMIUM = [
  font('Playfair Display', 'serif'),
  font('Cormorant Garamond', 'serif'),
  font('DM Serif Display', 'serif'),
  font('Bodoni Moda', 'serif'),
  font('Instrument Serif', 'serif'),
  font('Fraunces', 'serif'),
  font('Libre Caslon Display', 'serif'),
  font('Newsreader', 'serif'),
  font('Bricolage Grotesque', 'sans'),
  font('Space Grotesk', 'sans'),
  font('Sora', 'sans'),
  font('Outfit', 'sans'),
  font('Manrope', 'sans'),
  font('Plus Jakarta Sans', 'sans'),
  font('Syne', 'display'),
  font('Unbounded', 'display'),
];

const SANS = [
  font('Inter', 'sans'),
  font('DM Sans', 'sans'),
  font('Geist', 'sans'),
  font('Figtree', 'sans'),
  font('Public Sans', 'sans'),
  font('Work Sans', 'sans'),
  font('Archivo', 'sans'),
  font('Karla', 'sans'),
  font('Mulish', 'sans'),
  font('Nunito Sans', 'sans'),
  font('Rubik', 'sans'),
  font('Poppins', 'sans'),
  font('Montserrat', 'sans'),
  font('Raleway', 'sans'),
  font('Lato', 'sans'),
  font('Open Sans', 'sans'),
  font('Roboto', 'sans'),
  font('Source Sans 3', 'sans'),
  font('IBM Plex Sans', 'sans'),
  font('Fira Sans', 'sans'),
  font('Barlow', 'sans'),
  font('Quicksand', 'sans'),
  font('Josefin Sans', 'sans'),
  font('Noto Sans', 'sans'),
  font('PT Sans', 'sans'),
  font('Cabin', 'sans'),
  font('Ubuntu', 'sans'),
  font('Albert Sans', 'sans'),
  font('Onest', 'sans'),
  font('Schibsted Grotesk', 'sans'),
  font('Instrument Sans', 'sans'),
];

const SERIF = [
  font('Merriweather', 'serif'),
  font('Lora', 'serif'),
  font('Libre Baskerville', 'serif'),
  font('Crimson Text', 'serif'),
  font('EB Garamond', 'serif'),
  font('Source Serif 4', 'serif'),
  font('PT Serif', 'serif'),
  font('Noto Serif', 'serif'),
  font('Bitter', 'serif'),
  font('Zilla Slab', 'serif'),
  font('Domine', 'serif'),
  font('Spectral', 'serif'),
  font('Literata', 'serif'),
  font('Petrona', 'serif'),
  font('Frank Ruhl Libre', 'serif'),
  font('Cardo', 'serif'),
  font('Vollkorn', 'serif'),
  font('Baskervville', 'serif'),
  font('Young Serif', 'serif'),
  font('Gilda Display', 'serif'),
];

const DISPLAY = [
  font('Abril Fatface', 'display'),
  font('Alfa Slab One', 'display'),
  font('Anton', 'display'),
  font('Archivo Black', 'display'),
  font('Bebas Neue', 'display'),
  font('Oswald', 'display'),
  font('Righteous', 'display'),
  font('Cinzel', 'display'),
  font('Comfortaa', 'display'),
  font('Lobster', 'display'),
  font('Pacifico', 'display'),
  font('Rye', 'display'),
  font('Teko', 'display'),
  font('Staatliches', 'display'),
  font('Big Shoulders Display', 'display'),
  font('DM Serif Text', 'display'),
  font('Fjalla One', 'display'),
  font('Chonburi', 'display'),
];

const MONO = [
  font('JetBrains Mono', 'mono'),
  font('Fira Code', 'mono'),
  font('IBM Plex Mono', 'mono'),
  font('Space Mono', 'mono'),
  font('Source Code Pro', 'mono'),
  font('Roboto Mono', 'mono'),
  font('Inconsolata', 'mono'),
  font('DM Mono', 'mono'),
  font('Courier Prime', 'mono'),
  font('Ubuntu Mono', 'mono'),
  font('Red Hat Mono', 'mono'),
];

const HANDWRITING = [
  font('Caveat', 'script'),
  font('Dancing Script', 'script'),
  font('Great Vibes', 'script'),
  font('Satisfy', 'script'),
  font('Patrick Hand', 'script'),
  font('Shadows Into Light', 'script'),
  font('Amatic SC', 'script'),
  font('Indie Flower', 'script'),
  font('Kalam', 'script'),
  font('Sacramento', 'script'),
];

/** Premium first: the picker lists the groups in this order. */
export const FONT_GROUPS = [
  { id: 'premium', label: 'Premium', premium: true, fonts: PREMIUM },
  { id: 'sans', label: 'Sans serif', fonts: SANS },
  { id: 'serif', label: 'Serif', fonts: SERIF },
  { id: 'display', label: 'Display', fonts: DISPLAY },
  { id: 'mono', label: 'Monospace', fonts: MONO },
  { id: 'script', label: 'Handwriting', fonts: HANDWRITING },
];

export const ALL_FONTS = FONT_GROUPS.flatMap((group) => group.fonts);

const FALLBACKS = {
  serif: 'Georgia, "Times New Roman", serif',
  sans: 'system-ui, -apple-system, "Segoe UI", sans-serif',
  display: 'system-ui, "Segoe UI", sans-serif',
  mono: 'ui-monospace, "SFMono-Regular", monospace',
  script: '"Segoe Script", cursive',
};

/** The full CSS value stored on a component, with a matching fallback. */
export function fontStack(entry) {
  if (!entry?.name) return '';
  return `"${entry.name}", ${FALLBACKS[entry.category] || FALLBACKS.sans}`;
}

/** Matches a computed CSS family list ("Inter, system-ui, sans-serif") to a catalogue entry. */
export function fontFromStack(stack) {
  const first = String(stack || '')
    .split(',')[0]
    .trim()
    .replace(/^["']|["']$/g, '')
    .toLowerCase();
  if (!first) return null;
  return ALL_FONTS.find((entry) => entry.name.toLowerCase() === first) || null;
}

/** One stylesheet for many families; browsers only download the files they render. */
export function googleFontsHref(fonts = ALL_FONTS) {
  const families = fonts.map((entry) => `family=${entry.name.replace(/ /g, '+')}:wght@400;500;700`);
  return `https://fonts.googleapis.com/css2?${families.join('&')}&display=swap`;
}

const CANVAS_LINK_ID = 'b44-builder-fonts';

/** Adds the catalogue stylesheet to a document that does not have it yet. */
export function ensureFontStylesheet(doc) {
  if (!doc?.head) return;
  const href = googleFontsHref();
  // GrapesJS renders its canvas styles as plain links without our id, so match
  // on the href to avoid a second copy of the same stylesheet.
  const present = Array.from(doc.querySelectorAll('link[rel="stylesheet"]')).some(
    (link) => link.getAttribute('href') === href
  );
  if (present) return;
  const link = doc.createElement('link');
  link.id = CANVAS_LINK_ID;
  link.rel = 'stylesheet';
  link.setAttribute('href', href);
  doc.head.appendChild(link);
}

/** The catalogue families a page's CSS actually asks for. */
export function fontsUsedInCss(css) {
  const used = new Set();
  const pattern = /font-family\s*:\s*([^;}]+)/gi;
  let match;
  while ((match = pattern.exec(String(css || '')))) {
    const first = match[1].split(',')[0].trim().replace(/^["']|["']$/g, '').toLowerCase();
    if (first) used.add(first);
  }
  return ALL_FONTS.filter((entry) => used.has(entry.name.toLowerCase()));
}

/** Stylesheet tags for a standalone page document (published site, card preview). */
export function fontLinksForCss(css) {
  const fonts = fontsUsedInCss(css);
  if (!fonts.length) return '';
  return `<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link rel="stylesheet" href="${googleFontsHref(fonts)}" />`;
}
