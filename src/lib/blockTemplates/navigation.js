import { variant, body, btn, row, tag } from './themes';

const navLink = (t, label, extra = '') =>
  `<a href="#" style="color:${t.muted};font-size:12.5px;font-weight:600;text-decoration:none;${extra}">${label}</a>`;

const brand = (t, extra = '') =>
  `<strong style="font-family:${t.head};font-size:17px;letter-spacing:-0.02em;color:${t.ink};${extra}">My App</strong>`;

export default {
  banner: [
    variant('noir', 'banner-luxe', 'Luxe strip', 'Charcoal bar with a gold arrow', (t) =>
      `<div style="display:flex;align-items:center;justify-content:center;gap:10px;padding:11px 18px;background:${t.bg};border-bottom:1px solid ${t.line};font-family:${t.font};text-align:center">
        <span style="font-size:10px;font-weight:800;letter-spacing:0.24em;text-transform:uppercase;color:${t.accent}">New</span>
        <span style="font-size:12px;color:${t.ink}">Complimentary shipping on every order this week</span>
        <span style="color:${t.accent};font-size:12px">→</span>
      </div>`
    ),
    variant('aurora', 'banner-glow', 'Gradient notice', 'Soft gradient with a pill badge', (t) =>
      `<div style="display:flex;align-items:center;justify-content:center;gap:10px;flex-wrap:wrap;padding:12px 18px;background:${t.grad};font-family:${t.font};text-align:center">
        ${tag(t, 'Limited')}
        <span style="font-size:12px;font-weight:600;color:${t.ink}">Two months free on annual plans</span>
        <a href="#" style="font-size:12px;font-weight:700;color:${t.accent};text-decoration:none">Claim it →</a>
      </div>`
    ),
    variant('maison', 'banner-atelier', 'Atelier ribbon', 'Cream bar with a dotted rule', (t) =>
      `<div style="padding:12px 18px;background:${t.surface};border-bottom:1px dotted ${t.line};font-family:${t.font};text-align:center">
        <p style="margin:0;font-size:10.5px;letter-spacing:0.22em;text-transform:uppercase;color:${t.muted}">Handmade to order · Delivery in 5 days</p>
      </div>`
    ),
    variant('slate', 'banner-quiet', 'Quiet notice', 'Minimal bar with a dismiss', (t) =>
      `<div style="display:flex;align-items:center;justify-content:space-between;gap:12px;padding:10px 18px;background:${t.surface};border-bottom:1px solid ${t.line};font-family:${t.font}">
        <span style="font-size:11.5px;font-weight:600;color:${t.ink}">We use cookies to improve your visit.</span>
        <span style="display:flex;align-items:center;gap:12px">
          <a href="#" style="font-size:11.5px;font-weight:700;color:${t.accent};text-decoration:none">Okay</a>
          <span style="font-size:13px;color:${t.muted};line-height:1">×</span>
        </span>
      </div>`
    ),
    variant('neon', 'banner-pulse', 'Pulse bar', 'Midnight bar with a lime dot', (t) =>
      `<div style="display:flex;align-items:center;justify-content:center;gap:9px;padding:11px 18px;background:${t.bg};border-bottom:1px solid rgba(163,245,78,0.22);font-family:${t.font}">
        <span style="width:6px;height:6px;border-radius:999px;background:${t.accent};box-shadow:0 0 10px ${t.accent}"></span>
        <span style="font-size:11.5px;font-weight:600;color:${t.ink}">v2.0 is live — see what changed</span>
      </div>`
    ),
  ],

  header: [
    variant('aurora', 'header-clean', 'Clean header', 'Brand, links and a filled CTA', (t) =>
      `<header style="display:flex;align-items:center;justify-content:space-between;gap:14px;padding:16px 20px;background:${t.surface};border-bottom:1px solid ${t.line};font-family:${t.font}">
        ${brand(t)}
        <nav style="display:inline-flex;gap:18px">${navLink(t, 'Home')}${navLink(t, 'Features')}${navLink(t, 'Pricing')}</nav>
        ${btn(t, 'Start free')}
      </header>`
    ),
    variant('noir', 'header-luxe', 'Luxe header', 'Dark bar, gold call to action', (t) =>
      `<header style="display:flex;align-items:center;justify-content:space-between;gap:14px;padding:18px 20px;background:${t.bg};border-bottom:1px solid ${t.line};font-family:${t.font}">
        ${brand(t, `letter-spacing:0.06em;text-transform:uppercase;font-size:15px`)}
        <nav style="display:inline-flex;gap:20px">${navLink(t, 'Collection', `letter-spacing:0.1em;text-transform:uppercase;font-size:10.5px`)}${navLink(t, 'Story', `letter-spacing:0.1em;text-transform:uppercase;font-size:10.5px`)}${navLink(t, 'Contact', `letter-spacing:0.1em;text-transform:uppercase;font-size:10.5px`)}</nav>
        ${btn(t, 'Book a visit')}
      </header>`
    ),
    variant('maison', 'header-centred', 'Centred brand', 'Serif wordmark over a nav row', (t) =>
      `<header style="padding:20px;background:${t.surface};border-bottom:1px solid ${t.line};font-family:${t.font};text-align:center">
        <strong style="font-family:${t.head};font-size:22px;letter-spacing:0.12em;text-transform:uppercase;color:${t.ink}">Maison</strong>
        <nav style="display:flex;justify-content:center;gap:20px;margin-top:12px">${navLink(t, 'Shop')}${navLink(t, 'Journal')}${navLink(t, 'Stockists')}${navLink(t, 'Contact')}</nav>
      </header>`
    ),
    variant('slate', 'header-search', 'Search header', 'Brand, search field and account', (t) =>
      `<header style="display:flex;align-items:center;gap:14px;padding:14px 20px;background:${t.surface};border-bottom:1px solid ${t.line};font-family:${t.font}">
        ${brand(t)}
        <div style="flex:1;display:flex;align-items:center;gap:8px;padding:9px 12px;border:1px solid ${t.line};border-radius:${t.pill};background:${t.bg}">
          <span style="font-size:11px;color:${t.muted}">Search anything…</span>
        </div>
        ${navLink(t, 'Account')}
      </header>`
    ),
    variant('neon', 'header-pills', 'Pill header', 'Midnight bar with pill nav', (t) =>
      `<header style="display:flex;align-items:center;justify-content:space-between;gap:14px;padding:16px 20px;background:${t.bg};border-bottom:1px solid ${t.line};font-family:${t.font}">
        ${brand(t)}
        <nav style="display:inline-flex;gap:4px;padding:4px;border:1px solid ${t.line};border-radius:${t.pill};background:${t.surface}">
          ${['Home', 'Docs', 'Blog'].map((label, index) => `<a href="#" style="padding:6px 12px;border-radius:${t.pill};font-size:11.5px;font-weight:600;text-decoration:none;${index === 0 ? `background:${t.soft};color:${t.accent}` : `color:${t.muted}`}">${label}</a>`).join('')}
        </nav>
        ${btn(t, 'Get started')}
      </header>`
    ),
  ],

  footer: [
    variant('noir', 'footer-luxe', 'Luxe footer', 'Three columns on charcoal', (t) =>
      `<footer style="padding:32px 22px 26px;background:${t.bg};border-top:1px solid ${t.line};font-family:${t.font}">
        ${row(
          `<div style="flex:2 1 200px">${brand(t, 'font-size:18px')}${body(t, 'A short line about the house and what it stands for.', 'font-size:12px')}</div>
           <div style="flex:1 1 110px"><p style="margin:0 0 8px;font-size:10px;letter-spacing:0.22em;text-transform:uppercase;color:${t.accent}">Shop</p>${navLink(t, 'New in', 'display:block;margin-bottom:6px')}${navLink(t, 'Best sellers', 'display:block')}</div>
           <div style="flex:1 1 110px"><p style="margin:0 0 8px;font-size:10px;letter-spacing:0.22em;text-transform:uppercase;color:${t.accent}">House</p>${navLink(t, 'Story', 'display:block;margin-bottom:6px')}${navLink(t, 'Contact', 'display:block')}</div>`,
          '24px'
        )}
        <p style="margin:22px 0 0;font-size:10.5px;color:${t.muted};letter-spacing:0.08em">© 2026 My App · All rights reserved</p>
      </footer>`
    ),
    variant('aurora', 'footer-minimal', 'Minimal footer', 'Centred brand and quiet links', (t) =>
      `<footer style="padding:30px 22px;background:${t.surface};border-top:1px solid ${t.line};font-family:${t.font};text-align:center">
        ${brand(t)}
        <nav style="display:flex;justify-content:center;flex-wrap:wrap;gap:18px;margin-top:12px">${navLink(t, 'Home')}${navLink(t, 'Pricing')}${navLink(t, 'Privacy')}${navLink(t, 'Contact')}</nav>
        <p style="margin:16px 0 0;font-size:10.5px;color:${t.muted}">© 2026 My App. Built with care.</p>
      </footer>`
    ),
    variant('maison', 'footer-atelier', 'Atelier footer', 'Cream footer with a dotted rule', (t) =>
      `<footer style="padding:30px 22px 24px;background:${t.surface};border-top:1px dotted ${t.line};font-family:${t.font}">
        <div style="display:flex;flex-wrap:wrap;gap:20px;justify-content:space-between;align-items:flex-start">
          <div style="flex:1 1 200px">
            <strong style="font-family:${t.head};font-size:19px;letter-spacing:0.1em;text-transform:uppercase;color:${t.ink}">Maison</strong>
            ${body(t, 'Made in small batches, shipped with care.', 'font-size:12px')}
          </div>
          <nav style="display:flex;flex-wrap:wrap;gap:18px">${navLink(t, 'Shop')}${navLink(t, 'Journal')}${navLink(t, 'Contact')}</nav>
        </div>
        <p style="margin:20px 0 0;padding-top:14px;border-top:1px dotted ${t.line};font-size:10.5px;letter-spacing:0.1em;text-transform:uppercase;color:${t.muted}">© 2026 Maison</p>
      </footer>`
    ),
    variant('slate', 'footer-newsletter', 'Footer + signup', 'Four columns with an email field', (t) =>
      `<footer style="padding:30px 22px 24px;background:${t.surface};border-top:1px solid ${t.line};font-family:${t.font}">
        ${row(
          `<div style="flex:2 1 200px">${brand(t)}${body(t, 'Notes on what we are building, once a month.', 'font-size:12px')}</div>
           <div style="flex:1 1 110px"><p style="margin:0 0 8px;font-size:10.5px;font-weight:800;letter-spacing:0.1em;text-transform:uppercase;color:${t.muted}">Product</p>${navLink(t, 'Features', 'display:block;margin-bottom:6px')}${navLink(t, 'Pricing', 'display:block')}</div>
           <div style="flex:2 1 200px"><p style="margin:0 0 8px;font-size:10.5px;font-weight:800;letter-spacing:0.1em;text-transform:uppercase;color:${t.muted}">Stay in touch</p>
             <div style="display:flex;gap:6px"><input type="email" placeholder="you@example.com" style="flex:1;min-width:0;padding:9px 11px;border:1px solid ${t.line};border-radius:${t.pill};font-size:12px;color:${t.ink};background:${t.bg}" /><button type="button" style="padding:9px 14px;border:0;border-radius:${t.pill};background:${t.accent};color:${t.accentInk};font-size:11.5px;font-weight:700">Join</button></div>
           </div>`,
          '22px'
        )}
        <p style="margin:20px 0 0;font-size:10.5px;color:${t.muted}">© 2026 My App · Privacy · Terms</p>
      </footer>`
    ),
    variant('neon', 'footer-wordmark', 'Big wordmark', 'Oversized brand over lime links', (t) =>
      `<footer style="padding:34px 22px 24px;background:${t.bg};border-top:1px solid ${t.line};font-family:${t.font}">
        <p style="margin:0;font-size:34px;font-weight:800;letter-spacing:-0.04em;color:${t.ink};line-height:1">My App</p>
        <div style="display:flex;flex-wrap:wrap;gap:18px;margin-top:16px">
          ${['Product', 'Docs', 'Changelog', 'Contact']
            .map((label) => `<a href="#" style="font-size:11.5px;font-weight:600;color:${t.accent};text-decoration:none">${label}</a>`)
            .join('')}
        </div>
        <p style="margin:22px 0 0;font-size:10.5px;color:${t.muted}">© 2026 My App. All systems nominal.</p>
      </footer>`
    ),
  ],
};
