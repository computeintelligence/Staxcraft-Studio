/**
 * Design tokens for the block template library.
 *
 * Every block ships five templates, each built from a different theme
 * (palette + typographic voice + shape) so the picker never shows the same
 * design recoloured five times. All markup stays inline-styled so a template
 * keeps its look on the canvas, on the published site and inside a compiled
 * mobile/desktop build, where the app's Tailwind bundle is not present.
 */

const SANS = "Inter, system-ui, -apple-system, 'Segoe UI', sans-serif";
const SERIF = "'Iowan Old Style', 'Palatino Linotype', Georgia, serif";

export const THEMES = {
  aurora: {
    id: 'aurora',
    name: 'Aurora',
    bg: '#F6F5FF',
    surface: '#FFFFFF',
    ink: '#141029',
    muted: '#5B5877',
    line: '#E8E4F6',
    accent: '#5B4BE0',
    accentInk: '#FFFFFF',
    soft: '#EDE9FF',
    grad: 'linear-gradient(140deg,#EDE9FF 0%,#FFE8DC 100%)',
    font: SANS,
    head: SANS,
    radius: '20px',
    pill: '999px',
    shadow: '0 24px 48px -34px rgba(40,30,110,0.45)',
    eyebrow: '0.16em',
  },
  noir: {
    id: 'noir',
    name: 'Noir',
    bg: '#0C0C10',
    surface: '#15151C',
    ink: '#F5F3EE',
    muted: '#A6A3B4',
    line: 'rgba(255,255,255,0.12)',
    accent: '#D8B26A',
    accentInk: '#141008',
    soft: 'rgba(216,178,106,0.14)',
    grad: 'linear-gradient(140deg,#1B1A24,#0A0A0E)',
    font: SANS,
    head: SERIF,
    radius: '6px',
    pill: '4px',
    shadow: '0 30px 60px -40px rgba(0,0,0,0.9)',
    eyebrow: '0.24em',
  },
  maison: {
    id: 'maison',
    name: 'Maison',
    bg: '#FBF7F1',
    surface: '#FFFFFF',
    ink: '#2A211B',
    muted: '#7A6B60',
    line: '#E7DCCF',
    accent: '#B4552F',
    accentInk: '#FFFFFF',
    soft: '#F5E7DA',
    grad: 'linear-gradient(140deg,#F3E7D9,#FBF7F1)',
    font: SANS,
    head: SERIF,
    radius: '2px',
    pill: '2px',
    shadow: '0 18px 40px -32px rgba(90,60,40,0.5)',
    eyebrow: '0.26em',
  },
  slate: {
    id: 'slate',
    name: 'Slate',
    bg: '#F4F6F8',
    surface: '#FFFFFF',
    ink: '#0E1726',
    muted: '#5A6A7D',
    line: '#E1E7ED',
    accent: '#0F766E',
    accentInk: '#FFFFFF',
    soft: '#E3F4F1',
    grad: 'linear-gradient(140deg,#E6F1F4,#F8FBFC)',
    font: SANS,
    head: SANS,
    radius: '14px',
    pill: '10px',
    shadow: '0 18px 40px -34px rgba(15,40,60,0.5)',
    eyebrow: '0.14em',
  },
  neon: {
    id: 'neon',
    name: 'Neon',
    bg: '#070B16',
    surface: '#0E1526',
    ink: '#EAF0FF',
    muted: '#93A0BD',
    line: 'rgba(255,255,255,0.10)',
    accent: '#A3F54E',
    accentInk: '#08110A',
    soft: 'rgba(163,245,78,0.12)',
    grad: 'linear-gradient(140deg,#0B1830,#0A0E1C)',
    font: SANS,
    head: SANS,
    radius: '22px',
    pill: '999px',
    shadow: '0 26px 60px -34px rgba(0,0,0,0.85)',
    eyebrow: '0.18em',
  },
};

/** Builds one premium template entry for a block. */
export const variant = (themeId, id, name, note, render) => ({
  id,
  name,
  note,
  premium: true,
  content: render(THEMES[themeId]),
});

export const section = (t, inner, { pad = '34px 22px', bg, extra = '' } = {}) =>
  `<section style="padding:${pad};background:${bg || t.bg};font-family:${t.font};color:${t.ink};${extra}">${inner}</section>`;

export const eyebrow = (t, text, extra = '') =>
  `<p style="margin:0 0 12px;font-size:10.5px;font-weight:800;letter-spacing:${t.eyebrow};text-transform:uppercase;color:${t.accent};${extra}">${text}</p>`;

export const heading = (t, text, size = '26px', extra = '') =>
  `<h2 style="margin:0;font-family:${t.head};font-size:${size};line-height:1.14;letter-spacing:-0.02em;color:${t.ink};${extra}">${text}</h2>`;

export const body = (t, text, extra = '') =>
  `<p style="margin:9px 0 0;font-size:13px;line-height:1.65;color:${t.muted};${extra}">${text}</p>`;

export const btn = (t, label, { ghost = false, block = false } = {}) =>
  ghost
    ? `<a href="#" style="display:${block ? 'block' : 'inline-block'};text-align:center;padding:11px 20px;border:1px solid ${t.line};border-radius:${t.pill};color:${t.ink};font-size:13px;font-weight:700;text-decoration:none">${label}</a>`
    : `<a href="#" style="display:${block ? 'block' : 'inline-block'};text-align:center;padding:12px 22px;border-radius:${t.pill};background:${t.accent};color:${t.accentInk};font-size:13px;font-weight:700;text-decoration:none;box-shadow:${t.shadow}">${label}</a>`;

export const card = (t, inner, extra = '') =>
  `<div style="padding:18px;border:1px solid ${t.line};border-radius:${t.radius};background:${t.surface};box-shadow:${t.shadow};${extra}">${inner}</div>`;

export const grid = (inner, cols = 'repeat(auto-fit,minmax(190px,1fr))', gap = '12px') =>
  `<div style="display:grid;grid-template-columns:${cols};gap:${gap}">${inner}</div>`;

export const row = (inner, gap = '12px', extra = '') =>
  `<div style="display:flex;flex-wrap:wrap;gap:${gap};${extra}">${inner}</div>`;

export const avatar = (t, initials, extra = '') =>
  `<span style="display:grid;place-items:center;width:34px;height:34px;border-radius:999px;background:${t.soft};color:${t.accent};font-size:11px;font-weight:800;${extra}">${initials}</span>`;

export const stars = (t) => `<span style="letter-spacing:2px;color:${t.accent};font-size:11px">★★★★★</span>`;

export const tag = (t, text) =>
  `<span style="display:inline-block;padding:4px 10px;border-radius:${t.pill};background:${t.soft};color:${t.accent};font-size:10px;font-weight:800;letter-spacing:0.08em;text-transform:uppercase">${text}</span>`;

export const photo = (url, extra = '') =>
  `<div style="background-image:url('${url}');background-size:cover;background-position:center;${extra}"></div>`;
