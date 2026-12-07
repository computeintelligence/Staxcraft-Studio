/**
 * Shared building blocks for the visual builder templates.
 *
 * Every template is self-contained HTML + CSS so it can be loaded into the
 * GrapesJS canvas, published as-is, or bundled into a native build. Photos use
 * Unsplash's CDN with sizing parameters, which keeps the markup readable and
 * the images crisp at any canvas width.
 */

export const FONT = "Inter, system-ui, -apple-system, 'Segoe UI', sans-serif";
export const DISPLAY = "'Space Grotesk', 'Avenir Next', 'Helvetica Neue', Arial, sans-serif";
export const SERIF = "'Playfair Display', 'Didot', 'Bodoni MT', Georgia, serif";

export const INK = '#0F0F1A';
export const MUTED = '#5B5B6B';
export const LINE = '#ECECF2';

export const baseCss = (background = '#F7F7FB') => `
* { box-sizing: border-box; }
body { margin: 0; font-family: ${FONT}; background: ${background}; color: #0F0F1A; -webkit-font-smoothing: antialiased; }
a { color: inherit; }
img { max-width: 100%; }
::selection { background: rgba(120, 100, 255, 0.25); }
header { flex-wrap: wrap; }
@media (max-width: 620px) {
  header nav { order: 3; flex-basis: 100%; justify-content: center; gap: 14px; }
}

/* ---- motion ----
   The page rises in quietly, then every interactive surface answers the
   pointer. Transitions only: nothing moves unless it is hovered, so a long
   page stays calm while it is being read. Inline styles win over these
   rules, so a template can always opt an element out. */
html { scroll-behavior: smooth; }
@keyframes site-rise {
  from { opacity: 0; transform: translateY(16px); }
  to { opacity: 1; transform: translateY(0); }
}
header, section, footer { animation: site-rise 0.72s cubic-bezier(0.22, 1, 0.36, 1) both; }
section:nth-of-type(2) { animation-delay: 0.07s; }
section:nth-of-type(3) { animation-delay: 0.12s; }
section:nth-of-type(4) { animation-delay: 0.17s; }
section:nth-of-type(5) { animation-delay: 0.22s; }
a, button, [role='button'] {
  transition: transform 0.28s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.28s ease, opacity 0.28s ease;
}
a:hover, button:hover, [role='button']:hover { transform: translateY(-1.5px); }
a:active, button:active, [role='button']:active { transform: translateY(0) scale(0.99); }
article {
  transition: transform 0.4s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.4s ease, border-color 0.4s ease;
}
article:hover { transform: translateY(-4px); box-shadow: 0 24px 48px -34px rgba(15, 15, 26, 0.5); }
img { transition: transform 0.7s cubic-bezier(0.22, 1, 0.36, 1); }
article:hover img { transform: scale(1.03); }
@media (prefers-reduced-motion: reduce) {
  header, section, footer { animation: none !important; }
  a, button, article, img { transition: none !important; transform: none !important; }
}
`;

/** Unsplash CDN URL sized for the slot it fills. */
export const photo = (id, width = 1000) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=80`;

/** Cover image for a container that already sets its own size. */
export const img = (id, alt, width = 1000, style = '') =>
  `<img src="${photo(id, width)}" alt="${alt}" loading="lazy" style="display:block;width:100%;height:100%;object-fit:cover;${style}" />`;

/** Round portrait for avatar rows and testimonials. */
export const avatar = (id, alt, size = 34) =>
  `<img src="${photo(id, 200)}" alt="${alt}" loading="lazy" style="width:${size}px;height:${size}px;border-radius:999px;object-fit:cover;border:2px solid rgba(255,255,255,0.9)" />`;
