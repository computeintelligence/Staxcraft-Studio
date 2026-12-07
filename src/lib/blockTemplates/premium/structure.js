import { section, body } from '../themes';
import { make, lab } from './systems';

/** Structure blocks: containers, columns, rules and the page frame. */
export default {
  section: make('section', 'band', (s) =>
    section(
      s,
      `<div style="max-width:540px;${s.align === 'center' ? 'margin:0 auto;text-align:center' : ''}">
        ${lab(s, 'Section')}
        <h2 style="margin:10px 0 0;font-family:${s.head};font-size:22px;line-height:1.22;letter-spacing:-0.02em;color:${s.ink}">A calm place for your content</h2>
        ${body(s, 'Drop any block into this band — it keeps the padding and the background.', 'font-size:12.5px;max-width:420px')}
      </div>`,
      { pad: '30px 22px', bg: s.grad }
    )
  ),

  columns: make('columns', 'split', (s) =>
    section(
      s,
      `<div style="display:flex;flex-wrap:wrap;gap:16px">
        <div style="flex:1 1 200px;padding:18px;border:1px solid ${s.line};border-radius:${s.radius};background:${s.surface};box-shadow:${s.shadow}">
          ${lab(s, '01')}
          <h3 style="margin:8px 0 0;font-family:${s.head};font-size:16px;color:${s.ink}">What we do</h3>
          <p style="margin:6px 0 0;font-size:12.5px;line-height:1.7;color:${s.muted}">One clear sentence about this part of the work.</p>
        </div>
        <div style="flex:1 1 200px;padding:18px 0 0;border-top:1px solid ${s.line}">
          ${lab(s, '02')}
          <h3 style="margin:8px 0 0;font-family:${s.head};font-size:16px;color:${s.ink}">How it works</h3>
          <p style="margin:6px 0 0;font-size:12.5px;line-height:1.7;color:${s.muted}">A short line that explains the second column.</p>
        </div>
      </div>`,
      { pad: '28px 22px' }
    )
  ),

  columns3: make('columns3', 'trio', (s) =>
    section(
      s,
      `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px">
        ${['Design', 'Build', 'Ship']
          .map(
            (title, index) => `<div style="padding:16px;border:1px solid ${s.line};border-radius:${s.radius};background:${s.surface}">
              <p style="margin:0;font-family:${s.head};font-size:20px;color:${s.accent}">0${index + 1}</p>
              <h3 style="margin:8px 0 0;font-size:13.5px;color:${s.ink}">${title}</h3>
              <p style="margin:5px 0 0;font-size:12px;line-height:1.65;color:${s.muted}">A short supporting line.</p>
            </div>`
          )
          .join('')}
      </div>`,
      { pad: '28px 22px' }
    )
  ),

  divider: make('divider', 'rule', (s) =>
    `<div style="padding:16px 22px;background:${s.bg};font-family:${s.font}">
      <div style="display:flex;align-items:center;gap:12px">
        <div style="flex:1;height:1px;background:${s.line}"></div>
        ${lab(s, 'Chapter two')}
        <div style="flex:1;height:1px;background:${s.line}"></div>
      </div>
    </div>`
  ),

  spacer: make('spacer', 'breathing space', (s) => `<div style="height:34px;background:${s.bg}"></div>`),

  banner: make('banner', 'strip', (s) =>
    `<div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:10px;padding:12px 18px;background:${s.ink};font-family:${s.font}">
      <span style="font-size:11.5px;font-weight:600;color:${s.bg}">Free delivery on orders over $80</span>
      <a href="#" style="font-size:11.5px;font-weight:800;color:${s.accent};text-decoration:none">Shop the edit →</a>
    </div>`
  ),

  header: make('header', 'navigation', (s) =>
    `<header style="display:flex;flex-wrap:wrap;align-items:center;gap:12px;padding:16px 20px;background:${s.surface};border-bottom:1px solid ${s.line};font-family:${s.font}">
      <span style="font-family:${s.head};font-size:16px;font-weight:800;letter-spacing:-0.02em;color:${s.ink}">Northbound</span>
      <nav style="display:flex;flex-wrap:wrap;gap:16px;margin-left:auto">
        ${['Shop', 'Journal', 'About']
          .map((item) => `<a href="#" style="font-size:12px;font-weight:600;color:${s.muted};text-decoration:none">${item}</a>`)
          .join('')}
      </nav>
      <a href="#" style="padding:8px 14px;border-radius:${s.pill};background:${s.accent};color:${s.accentInk};font-size:11.5px;font-weight:800;text-decoration:none">Contact</a>
    </header>`
  ),

  footer: make('footer', 'footer', (s) => {
    const edge = s.id === 'dusk' ? 'rgba(0,0,0,0.12)' : 'rgba(255,255,255,0.16)';
    return `<footer style="padding:30px 22px 24px;background:${s.ink};font-family:${s.font};color:${s.bg}">
      <div style="display:flex;flex-wrap:wrap;gap:20px">
        <div style="flex:1 1 190px">
          <p style="margin:0;font-family:${s.head};font-size:17px;font-weight:800;letter-spacing:-0.02em;color:${s.bg}">Northbound</p>
          <p style="margin:8px 0 0;font-size:11.5px;line-height:1.7;opacity:0.7">Made in small batches, shipped from the coast.</p>
        </div>
        ${[
          ['Shop', ['New in', 'Bestsellers', 'Sale']],
          ['Company', ['About', 'Journal', 'Contact']],
        ]
          .map(
            ([title, items]) => `<div style="flex:0 1 110px">
              <p style="margin:0;font-size:9.5px;font-weight:800;letter-spacing:${s.eyebrow};text-transform:uppercase;opacity:0.55">${title}</p>
              ${items.map((item) => `<p style="margin:7px 0 0;font-size:11.5px;opacity:0.85">${item}</p>`).join('')}
            </div>`
          )
          .join('')}
      </div>
      <div style="margin-top:22px;padding-top:14px;border-top:1px solid ${edge};display:flex;flex-wrap:wrap;gap:8px;justify-content:space-between">
        <span style="font-size:10.5px;opacity:0.6">© 2026 Northbound Studio</span>
        <span style="font-size:10.5px;opacity:0.6">Privacy · Terms</span>
      </div>
    </footer>`;
  }),
};
