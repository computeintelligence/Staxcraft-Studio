import { section, heading, body, btn, card, tag } from '../themes';
import { make, lab, img } from './systems';

/** A small icon tile that follows the design system's palette. */
const glyph = (s, path) =>
  `<span style="display:grid;place-items:center;width:40px;height:40px;border-radius:${s.radius};background:${s.soft};color:${s.accent}"><svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${path}</svg></span>`;

const plan = (s, name, price, note, featured) =>
  `<article style="flex:1 1 170px;padding:18px;border:1px solid ${featured ? s.accent : s.line};border-radius:${s.radius};background:${featured ? s.accent : s.surface};color:${featured ? s.accentInk : s.ink};box-shadow:${s.shadow}">
    <p style="margin:0;font-size:9.5px;font-weight:800;letter-spacing:${s.eyebrow};text-transform:uppercase;color:${featured ? s.accentInk : s.muted};opacity:${featured ? 0.85 : 1}">${name}</p>
    <p style="margin:8px 0 0;font-family:${s.head};font-size:26px;letter-spacing:-0.03em">${price}</p>
    <p style="margin:2px 0 0;font-size:11.5px;color:${featured ? s.accentInk : s.muted};opacity:${featured ? 0.85 : 1}">${note}</p>
    <a href="#" style="display:block;margin-top:14px;padding:10px;border-radius:${s.pill};border:1px solid ${featured ? 'transparent' : s.line};background:${featured ? s.surface : 'transparent'};color:${s.ink};text-align:center;font-size:12px;font-weight:700;text-decoration:none">Choose ${name}</a>
  </article>`;

/** Extra blocks: cards, grids, process, data and account surfaces. */
export default {
  card: make('card', 'card', (s) =>
    section(
      s,
      card(
        s,
        `${lab(s, 'Guide')}
        <h3 style="margin:9px 0 0;font-family:${s.head};font-size:18px;line-height:1.25;color:${s.ink}">A quiet place for one idea</h3>
        ${body(s, 'A short description that sets up the action below, kept to two lines.', 'font-size:12.5px')}
        <div style="margin-top:14px"><a href="#" style="font-size:12px;font-weight:800;color:${s.accent};text-decoration:none">Read the guide →</a></div>`,
        'max-width:420px;margin:0 auto'
      ),
      { pad: '28px 22px', bg: s.grad }
    )
  ),

  bento: make('bento', 'bento grid', (s) => {
    const tile = (inner, extra = '') =>
      `<div style="padding:16px;border:1px solid ${s.line};border-radius:${s.radius};background:${s.surface};box-shadow:${s.shadow};${extra}">${inner}</div>`;
    return section(
      s,
      `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:10px">
        ${tile(
          `${lab(s, 'Overview')}
          <h3 style="margin:9px 0 0;font-family:${s.head};font-size:19px;line-height:1.2;color:${s.ink}">Everything in one view</h3>
          ${body(s, 'A wide tile for the headline, smaller tiles for the details.', 'font-size:12px')}`,
          `grid-column:1/-1;background:${s.grad}`
        )}
        ${tile(`<p style="margin:0;font-family:${s.head};font-size:24px;letter-spacing:-0.03em;color:${s.accent}">12k</p><p style="margin:2px 0 0;font-size:11px;font-weight:600;color:${s.muted}">Members</p>`)}
        ${tile(`<p style="margin:0;font-family:${s.head};font-size:24px;letter-spacing:-0.03em;color:${s.accent}">98%</p><p style="margin:2px 0 0;font-size:11px;font-weight:600;color:${s.muted}">Satisfied</p>`)}
        ${tile(
          `<div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px">
            <p style="margin:0;font-size:12.5px;font-weight:700;color:${s.ink}">Ready to see it for yourself?</p>
            ${btn(s, 'Take the tour')}
          </div>`,
          'grid-column:1/-1'
        )}
      </div>`,
      { pad: '28px 22px' }
    );
  }),

  steps: make('steps', 'process', (s) =>
    section(
      s,
      `<div style="max-width:420px;${s.align === 'center' ? 'margin:0 auto;text-align:center' : ''}">
        ${lab(s, 'How it works')}
        ${heading(s, 'Three steps to live', '23px', 'margin-top:10px')}
      </div>
      <div style="display:grid;gap:16px;margin-top:20px;max-width:480px">
        ${[
          ['01', 'Pick a starting point', 'Choose a template or drag blocks onto a blank page.'],
          ['02', 'Make it yours', 'Edit the copy, swap the images and tune the styling.'],
          ['03', 'Publish and share', 'Get a live address, then compile an app from the same design.'],
        ]
          .map(
            ([number, title, copy]) => `<div style="display:flex;gap:14px;${s.align === 'center' ? 'text-align:left' : ''}">
              <span style="display:grid;place-items:center;flex:none;width:34px;height:34px;border-radius:999px;background:${s.soft};color:${s.accent};font-size:11px;font-weight:800">${number}</span>
              <div><h3 style="margin:2px 0 0;font-family:${s.head};font-size:14.5px;color:${s.ink}">${title}</h3>
              <p style="margin:4px 0 0;font-size:12.5px;line-height:1.7;color:${s.muted}">${copy}</p></div>
            </div>`
          )
          .join('')}
      </div>`,
      { pad: '30px 22px' }
    )
  ),

  timeline: make('timeline', 'timeline', (s) =>
    section(
      s,
      `<div style="max-width:420px">
        ${lab(s, 'The story so far')}
        ${heading(s, 'Milestones that matter', '23px', 'margin-top:10px')}
      </div>
      <div style="margin-top:20px;padding-left:22px;border-left:2px solid ${s.line};max-width:480px">
        ${[
          ['2024', 'The first version', 'A small launch with one clear promise.'],
          ['2025', 'Growing with the community', 'New features shaped by the people using it.'],
          ['Today', 'Where we are now', 'The same idea, grown into something bigger.'],
        ]
          .map(
            ([date, title, copy], index) => `<div style="position:relative;padding-bottom:${index === 2 ? '0' : '18px'}">
              <span style="position:absolute;left:-29px;top:2px;width:12px;height:12px;border-radius:999px;background:${index === 0 ? s.accent : s.soft};border:2px solid ${s.bg}"></span>
              ${lab(s, date)}
              <h3 style="margin:6px 0 0;font-family:${s.head};font-size:14.5px;color:${s.ink}">${title}</h3>
              <p style="margin:4px 0 0;font-size:12.5px;line-height:1.7;color:${s.muted}">${copy}</p>
            </div>`
          )
          .join('')}
      </div>`,
      { pad: '30px 22px' }
    )
  ),

  'icon-row': make('icon-row', 'icon features', (s) =>
    section(
      s,
      `<div style="max-width:420px;${s.align === 'center' ? 'margin:0 auto;text-align:center' : ''}">
        ${lab(s, 'Why us')}
        ${heading(s, 'Small things, done well', '23px', 'margin-top:10px')}
      </div>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:18px;margin-top:20px">
        ${[
          ['Fast', 'Loads in a blink, even on a slow connection.', '<path d="M13 2 3 14h7l-1 8 10-12h-7l1-8Z"/>'],
          ['Secure', 'Private by default, with nothing extra to configure.', '<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6l-8-3Z"/><path d="m9 12 2 2 4-4"/>'],
          ['Measurable', 'See what people use and improve from there.', '<path d="M12 20V10M18 20V4M6 20v-4"/>'],
        ]
          .map(
            ([title, copy, path]) => `<div>
              ${glyph(s, path)}
              <h3 style="margin:12px 0 0;font-family:${s.head};font-size:14.5px;color:${s.ink}">${title}</h3>
              <p style="margin:5px 0 0;font-size:12.5px;line-height:1.7;color:${s.muted}">${copy}</p>
            </div>`
          )
          .join('')}
      </div>`,
      { pad: '30px 22px' }
    )
  ),

  table: make('table', 'comparison table', (s) =>
    section(
      s,
      `<div style="max-width:440px">
        ${lab(s, 'Plans')}
        ${heading(s, 'Compare at a glance', '23px', 'margin-top:10px')}
      </div>
      <div style="margin-top:18px;overflow-x:auto;border:1px solid ${s.line};border-radius:${s.radius};background:${s.surface};box-shadow:${s.shadow}">
        <table style="width:100%;border-collapse:collapse;font-size:12px;color:${s.ink};font-family:${s.font}">
          <thead>
            <tr style="background:${s.soft}">
              <th style="padding:10px 12px;text-align:left;font-size:9.5px;font-weight:800;letter-spacing:${s.eyebrow};text-transform:uppercase;color:${s.muted}">Feature</th>
              <th style="padding:10px 12px;text-align:center;font-size:9.5px;font-weight:800;letter-spacing:${s.eyebrow};text-transform:uppercase;color:${s.muted}">Starter</th>
              <th style="padding:10px 12px;text-align:center;font-size:9.5px;font-weight:800;letter-spacing:${s.eyebrow};text-transform:uppercase;color:${s.accent}">Pro</th>
            </tr>
          </thead>
          <tbody>
            ${[
              ['Pages', '3', 'Unlimited'],
              ['Custom domain', '—', 'Included'],
              ['App builds', '—', 'Included'],
              ['Support', 'Email', 'Priority'],
            ]
              .map(
                ([label, starter, pro]) => `<tr style="border-top:1px solid ${s.line}">
                  <td style="padding:10px 12px">${label}</td>
                  <td style="padding:10px 12px;text-align:center;color:${s.muted}">${starter}</td>
                  <td style="padding:10px 12px;text-align:center;font-weight:700;color:${s.accent}">${pro}</td>
                </tr>`
              )
              .join('')}
          </tbody>
        </table>
      </div>`,
      { pad: '30px 22px' }
    )
  ),

  pricing3: make('pricing3', 'three plans', (s) =>
    section(
      s,
      `<div style="max-width:420px;${s.align === 'center' ? 'margin:0 auto;text-align:center' : ''}">
        ${lab(s, 'Pricing')}
        ${heading(s, 'Plans for every stage', '23px', 'margin-top:10px')}
        ${body(s, 'Start small and upgrade when you are ready.', 'font-size:12.5px')}
      </div>
      <div style="display:flex;flex-wrap:wrap;gap:12px;margin-top:18px">
        ${plan(s, 'Starter', '$0', 'Free forever', false)}
        ${plan(s, 'Studio', '$19', 'per month', true)}
        ${plan(s, 'Scale', '$49', 'per month', false)}
      </div>`,
      { pad: '30px 22px' }
    )
  ),

  blog: make('blog', 'article list', (s) =>
    section(
      s,
      `<div style="display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:8px">
        ${heading(s, 'From the journal', '23px')}
        <a href="#" style="font-size:11.5px;font-weight:800;color:${s.accent};text-decoration:none">All posts →</a>
      </div>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px;margin-top:16px">
        ${[
          ['Design', 'A quieter approach to layout', '4 min read', img('photo-1514228742587-6b1558fcca3d', 700)],
          ['Build', 'Shipping a page in an afternoon', '6 min read', img('photo-1497366754035-f200968a6e72', 700)],
          ['Growth', 'What the first 100 visitors taught us', '5 min read', img('photo-1521737604893-d14cc237f11d', 700)],
        ]
          .map(
            ([kind, title, read, url]) => `<article style="overflow:hidden;border:1px solid ${s.line};border-radius:${s.radius};background:${s.surface};box-shadow:${s.shadow}">
              <div style="height:96px;background-image:url('${url}');background-size:cover;background-position:center"></div>
              <div style="padding:13px">
                ${tag(s, kind)}
                <h3 style="margin:8px 0 0;font-family:${s.head};font-size:13.5px;line-height:1.35;color:${s.ink}">${title}</h3>
                <p style="margin:6px 0 0;font-size:11px;color:${s.muted}">${read}</p>
              </div>
            </article>`
          )
          .join('')}
      </div>`,
      { pad: '30px 22px' }
    )
  ),

  countdown: make('countdown', 'countdown', (s) =>
    section(
      s,
      `<div style="max-width:440px;margin:0 auto;text-align:center">
        ${lab(s, 'Launching soon')}
        ${heading(s, 'Something good is coming', '25px', 'margin-top:10px')}
        ${body(s, 'Join the list and we will send one email when the doors open.', 'font-size:12.5px;max-width:320px;margin-left:auto;margin-right:auto')}
        <div style="display:flex;flex-wrap:wrap;justify-content:center;gap:8px;margin-top:18px">
          ${[
            ['06', 'Days'],
            ['12', 'Hours'],
            ['45', 'Minutes'],
            ['30', 'Seconds'],
          ]
            .map(
              ([value, unit]) => `<div style="min-width:60px;padding:10px 8px;border-radius:${s.radius};background:${s.soft};border:1px solid ${s.line}">
                <p style="margin:0;font-family:${s.head};font-size:20px;font-weight:800;color:${s.accent}">${value}</p>
                <p style="margin:2px 0 0;font-size:9px;font-weight:700;letter-spacing:${s.eyebrow};text-transform:uppercase;color:${s.muted}">${unit}</p>
              </div>`
            )
            .join('')}
        </div>
        <div style="margin-top:18px">${btn(s, 'Join the waitlist')}</div>
      </div>`,
      { pad: '34px 22px', bg: s.grad }
    )
  ),

  'contact-cards': make('contact-cards', 'contact cards', (s) =>
    section(
      s,
      `<div style="max-width:420px">
        ${lab(s, 'Contact')}
        ${heading(s, 'Ways to reach us', '23px', 'margin-top:10px')}
      </div>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px;margin-top:18px">
        ${[
          ['Email', 'hello@example.com', '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>'],
          ['Phone', '+1 (555) 010-2040', '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2Z"/>'],
          ['Studio', '14 Market Street, Cape Town', '<path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>'],
        ]
          .map(
            ([title, value, path]) => `<div style="padding:16px;border:1px solid ${s.line};border-radius:${s.radius};background:${s.surface};box-shadow:${s.shadow}">
              ${glyph(s, path)}
              <p style="margin:12px 0 0;font-family:${s.head};font-size:13px;font-weight:700;color:${s.ink}">${title}</p>
              <p style="margin:2px 0 0;font-size:11.5px;line-height:1.6;color:${s.muted}">${value}</p>
            </div>`
          )
          .join('')}
      </div>`,
      { pad: '30px 22px' }
    )
  ),

  'hero-video': make('hero-video', 'video hero', (s) =>
    section(
      s,
      `<div style="position:relative;padding:44px 22px 40px;text-align:center;overflow:hidden">
        <div style="position:absolute;inset:0;background-image:url('${img('photo-1521737604893-d14cc237f11d', 1400)}');background-size:cover;background-position:center;opacity:0.22"></div>
        <div style="position:relative;max-width:520px;margin:0 auto">
          ${lab(s, 'Watch the film')}
          <h1 style="margin:12px 0 0;font-family:${s.head};font-size:34px;line-height:1.08;letter-spacing:-0.03em;color:${s.ink}">See how it all comes together</h1>
          ${body(s, 'A two-minute look behind the scenes, then try it for yourself.', 'font-size:13.5px;max-width:360px;margin-left:auto;margin-right:auto')}
          <div style="display:grid;place-items:center;width:56px;height:56px;margin:22px auto 0;border-radius:999px;background:${s.surface};border:1px solid ${s.line};box-shadow:${s.shadow}">
            <div style="width:0;height:0;margin-left:3px;border-left:13px solid ${s.accent};border-top:8px solid transparent;border-bottom:8px solid transparent"></div>
          </div>
          <div style="display:flex;flex-wrap:wrap;justify-content:center;gap:10px;margin-top:20px">
            ${btn(s, 'Start free')}${btn(s, 'Book a demo', { ghost: true })}
          </div>
        </div>
      </div>`,
      { pad: '0', bg: s.bg }
    )
  ),

  login: make('login', 'sign-in card', (s) =>
    section(
      s,
      `<div style="max-width:340px;margin:0 auto;padding:24px;border:1px solid ${s.line};border-radius:${s.radius};background:${s.surface};box-shadow:${s.shadow}">
        ${lab(s, 'Account')}
        <h2 style="margin:9px 0 0;font-family:${s.head};font-size:20px;color:${s.ink}">Welcome back</h2>
        ${body(s, 'Sign in to pick up where you left off.', 'font-size:12px')}
        <div style="display:grid;gap:8px;margin-top:16px">
          <input type="email" placeholder="you@example.com" style="width:100%;padding:11px 13px;border:1px solid ${s.line};border-radius:${s.pill};font-size:12.5px;color:${s.ink};background:${s.bg}" />
          <input type="password" placeholder="Password" style="width:100%;padding:11px 13px;border:1px solid ${s.line};border-radius:${s.pill};font-size:12.5px;color:${s.ink};background:${s.bg}" />
        </div>
        <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:10px">
          <span style="font-size:11px;color:${s.muted}">Remember me</span>
          <a href="#" style="font-size:11px;font-weight:700;color:${s.accent};text-decoration:none">Forgot?</a>
        </div>
        <div style="margin-top:14px">${btn(s, 'Sign in', { block: true })}</div>
        <p style="margin:14px 0 0;text-align:center;font-size:11px;color:${s.muted}">New here? <a href="#" style="font-weight:700;color:${s.accent};text-decoration:none">Create an account</a></p>
      </div>`,
      { pad: '30px 22px', bg: s.grad }
    )
  ),

  waitlist: make('waitlist', 'waitlist', (s) =>
    section(
      s,
      `<div style="max-width:440px;margin:0 auto;text-align:center">
        <p style="margin:0;font-size:9.5px;font-weight:800;letter-spacing:${s.eyebrow};text-transform:uppercase;color:${s.accentInk};opacity:0.75">Early access</p>
        <h2 style="margin:10px 0 0;font-family:${s.head};font-size:24px;line-height:1.15;color:${s.accentInk}">Be first in line</h2>
        <p style="margin:8px auto 0;max-width:320px;font-size:12.5px;line-height:1.65;color:${s.accentInk};opacity:0.82">Join the list and we will send one email when the doors open.</p>
        <div style="display:flex;flex-wrap:wrap;justify-content:center;gap:8px;max-width:380px;margin:18px auto 0">
          <input type="email" placeholder="you@example.com" style="flex:1 1 180px;padding:11px 14px;border:0;border-radius:${s.pill};font-size:12.5px;color:${s.ink};background:${s.surface}" />
          <a href="#" style="padding:11px 20px;border-radius:${s.pill};background:${s.ink};color:${s.bg};font-size:12px;font-weight:800;text-decoration:none">Join waitlist</a>
        </div>
        <p style="margin:12px 0 0;font-size:10.5px;color:${s.accentInk};opacity:0.7">No spam. Leave whenever you like.</p>
      </div>`,
      { pad: '32px 22px', bg: s.accent }
    )
  ),

  'product-feature': make('product-feature', 'featured product', (s) =>
    section(
      s,
      `<div style="display:flex;flex-wrap:wrap;gap:20px;align-items:center">
        <div style="flex:1 1 220px;min-height:220px;border:1px solid ${s.line};border-radius:${s.radius};background-image:url('${img('photo-1512436991641-6745cdb1723f', 1000)}');background-size:cover;background-position:center;box-shadow:${s.shadow}"></div>
        <div style="flex:1 1 220px">
          ${lab(s, 'New arrival')}
          <h2 style="margin:10px 0 0;font-family:${s.head};font-size:24px;line-height:1.15;color:${s.ink}">The everyday tote</h2>
          ${body(s, 'Heavyweight canvas, a wide opening and a pocket for the small things.', 'font-size:12.5px;max-width:320px')}
          <div style="display:flex;align-items:baseline;gap:8px;margin-top:14px">
            <span style="font-family:${s.head};font-size:21px;font-weight:800;color:${s.ink}">$38.00</span>
            <span style="font-size:12px;color:${s.muted};text-decoration:line-through">$48.00</span>
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:16px">
            ${btn(s, 'Add to cart')}${btn(s, 'Details', { ghost: true })}
          </div>
        </div>
      </div>`,
      { pad: '30px 22px' }
    )
  ),
};
