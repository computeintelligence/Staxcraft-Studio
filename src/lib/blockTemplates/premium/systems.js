/**
 * Seven more design systems for the premium block library.
 *
 * Each system is a complete visual voice — palette, type, shape, alignment and
 * detail — so the same block comes out as seven different designs instead of
 * one layout recoloured seven times. Markup stays inline-styled for the canvas,
 * the published site and compiled builds.
 */

const SANS = "Inter, system-ui, -apple-system, 'Segoe UI', sans-serif";
const SERIF = "'Iowan Old Style', 'Palatino Linotype', Georgia, serif";

export const SYSTEMS = {
  swiss: {
    id: 'swiss',
    name: 'Swiss',
    blurb: 'Hairlines, red accent, tight caps',
    bg: '#FFFFFF',
    surface: '#FFFFFF',
    ink: '#0B0B0B',
    muted: '#5A5A5A',
    line: '#E3E3E3',
    accent: '#D93A2B',
    accentInk: '#FFFFFF',
    soft: '#FBEBE8',
    grad: 'linear-gradient(180deg,#FFFFFF 0%,#F4F4F4 100%)',
    font: SANS,
    head: SANS,
    radius: '2px',
    pill: '2px',
    shadow: 'none',
    eyebrow: '0.22em',
    align: 'left',
    caps: true,
    rule: true,
  },
  atlas: {
    id: 'atlas',
    name: 'Atlas',
    blurb: 'Stone page, cobalt action',
    bg: '#EFEDE8',
    surface: '#FFFFFF',
    ink: '#14161A',
    muted: '#5B6270',
    line: '#DEDCD5',
    accent: '#2F4BD6',
    accentInk: '#FFFFFF',
    soft: '#E7EAFB',
    grad: 'linear-gradient(140deg,#EFEDE8 0%,#F7F6F2 100%)',
    font: SANS,
    head: SANS,
    radius: '10px',
    pill: '8px',
    shadow: '0 14px 34px -28px rgba(20,30,80,0.45)',
    eyebrow: '0.16em',
    align: 'left',
    caps: false,
    rule: true,
  },
  linen: {
    id: 'linen',
    name: 'Linen',
    blurb: 'Ivory, serif heads, centred',
    bg: '#FBF8F1',
    surface: '#FFFFFF',
    ink: '#221F1A',
    muted: '#6F6A5E',
    line: '#E6E0D3',
    accent: '#33564A',
    accentInk: '#FFFFFF',
    soft: '#E9F0EC',
    grad: 'linear-gradient(140deg,#F6F2E8 0%,#FBF8F1 100%)',
    font: SANS,
    head: SERIF,
    radius: '4px',
    pill: '4px',
    shadow: '0 16px 36px -32px rgba(60,50,30,0.45)',
    eyebrow: '0.28em',
    align: 'center',
    caps: true,
    rule: true,
  },
  mono: {
    id: 'mono',
    name: 'Mono',
    blurb: 'Black on white, sharp corners',
    bg: '#F6F6F5',
    surface: '#FFFFFF',
    ink: '#0F0F0F',
    muted: '#63636A',
    line: '#D9D9D6',
    accent: '#0F0F0F',
    accentInk: '#FFFFFF',
    soft: '#ECECEA',
    grad: 'linear-gradient(180deg,#FFFFFF 0%,#EFEFED 100%)',
    font: SANS,
    head: SANS,
    radius: '0px',
    pill: '0px',
    shadow: 'none',
    eyebrow: '0.26em',
    align: 'center',
    caps: true,
    rule: true,
  },
  dusk: {
    id: 'dusk',
    name: 'Dusk',
    blurb: 'Deep plum, lavender glow',
    bg: '#14121C',
    surface: '#1C1928',
    ink: '#F4F1FF',
    muted: '#A9A2C4',
    line: 'rgba(255,255,255,0.12)',
    accent: '#B9A6FF',
    accentInk: '#141021',
    soft: 'rgba(185,166,255,0.14)',
    grad: 'linear-gradient(140deg,#221C36 0%,#100E18 100%)',
    font: SANS,
    head: SANS,
    radius: '20px',
    pill: '999px',
    shadow: '0 26px 56px -34px rgba(0,0,0,0.9)',
    eyebrow: '0.18em',
    align: 'left',
    caps: false,
    rule: false,
  },
  citrus: {
    id: 'citrus',
    name: 'Citrus',
    blurb: 'Warm white, tangerine, bold',
    bg: '#FFFCF3',
    surface: '#FFFFFF',
    ink: '#17150F',
    muted: '#5F5A4C',
    line: '#EDE6D4',
    accent: '#F2621E',
    accentInk: '#FFFFFF',
    soft: '#FFEDE2',
    grad: 'linear-gradient(140deg,#FFF4E6 0%,#FFFCF3 100%)',
    font: SANS,
    head: SANS,
    radius: '14px',
    pill: '999px',
    shadow: '0 18px 40px -30px rgba(180,80,20,0.4)',
    eyebrow: '0.14em',
    align: 'left',
    caps: false,
    rule: true,
  },
  harbor: {
    id: 'harbor',
    name: 'Harbor',
    blurb: 'Slate blue, amber detail, airy',
    bg: '#EDF1F6',
    surface: '#FFFFFF',
    ink: '#12233B',
    muted: '#5A6B80',
    line: '#DCE3EC',
    accent: '#C08A3E',
    accentInk: '#1B1206',
    soft: '#F7EBD8',
    grad: 'linear-gradient(140deg,#E8EEF6 0%,#F7F9FC 100%)',
    font: SANS,
    head: SANS,
    radius: '18px',
    pill: '999px',
    shadow: '0 20px 44px -32px rgba(18,35,59,0.42)',
    eyebrow: '0.18em',
    align: 'center',
    caps: false,
    rule: true,
  },
};

/** Seven premium templates for one block — one per design system. */
export const make = (blockId, label, render) =>
  Object.values(SYSTEMS).map((system) => ({
    id: `${blockId}-${system.id}`,
    name: `${system.name} ${label}`,
    note: system.blurb,
    premium: true,
    content: render(system),
  }));

/** A small tracked label that follows the system's casing rules. */
export const lab = (system, text) =>
  `<p style="margin:0;font-size:9.5px;font-weight:800;letter-spacing:${system.eyebrow};text-transform:${
    system.caps ? 'uppercase' : 'none'
  };color:${system.muted}">${text}</p>`;

/** A hairline rule, only for systems that draw them. */
export const hair = (system, extra = '') =>
  system.rule ? `<div style="height:1px;background:${system.line};${extra}"></div>` : '';

/** Centred or left aligned, following the system. */
export const alignStyle = (system) => `text-align:${system.align}`;

/** Photo helper that keeps the same CDN treatment across templates. */
export const img = (id, width = 1200) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=70`;
