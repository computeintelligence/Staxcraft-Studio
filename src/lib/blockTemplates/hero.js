import { variant, section, eyebrow, heading, body, btn, card, tag, photo } from './themes';

const trust = (t) =>
  `<div style="display:flex;align-items:center;gap:10px;margin-top:18px">
    <span style="display:flex">
      ${['AM', 'JT', 'RK'].map((initials, index) => `<span style="display:grid;place-items:center;width:26px;height:26px;margin-left:${index ? '-8px' : '0'};border:2px solid ${t.surface};border-radius:999px;background:${t.soft};color:${t.accent};font-size:9px;font-weight:800">${initials}</span>`).join('')}
    </span>
    <span style="font-size:11.5px;font-weight:600;color:${t.muted}">Loved by 2,000+ teams</span>
  </div>`;

export default {
  hero: [
    variant('aurora', 'hero-centred', 'Centred glow', 'Soft gradient with a badge and trust row', (t) =>
      section(
        t,
        `<div style="text-align:center">
          ${tag(t, 'New · v2.0')}
          <h1 style="margin:14px 0 0;font-family:${t.head};font-size:34px;line-height:1.08;letter-spacing:-0.035em;color:${t.ink}">Build something people love</h1>
          ${body(t, 'A clean, mobile-first starting point. Drop blocks in, edit the copy, then publish.', 'max-width:360px;margin-left:auto;margin-right:auto;font-size:14px')}
          <div style="display:flex;flex-wrap:wrap;justify-content:center;gap:10px;margin-top:20px">${btn(t, 'Get started')}${btn(t, 'See how it works', { ghost: true })}</div>
          <div style="display:flex;justify-content:center">${trust(t)}</div>
        </div>`,
        { pad: '42px 22px 38px', bg: t.grad }
      )
    ),
    variant('noir', 'hero-editorial', 'Editorial', 'Left-aligned serif with a gold rule', (t) =>
      section(
        t,
        `<div style="max-width:520px">
          ${eyebrow(t, 'Est. 2016')}
          <h1 style="margin:0;font-family:${t.head};font-size:40px;line-height:1.02;letter-spacing:-0.03em;color:${t.ink}">Quiet luxury, made to last</h1>
          <div style="margin:18px 0;width:56px;height:2px;background:${t.accent}"></div>
          ${body(t, 'A considered collection of objects for the home, made in small batches by people who care about the details.', 'font-size:13.5px;max-width:420px')}
          <div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:24px">${btn(t, 'Explore the collection')}${btn(t, 'Our story', { ghost: true })}</div>
        </div>`,
        { pad: '46px 22px' }
      )
    ),
    variant('maison', 'hero-atelier', 'Atelier', 'Serif headline over a framed image', (t) =>
      section(
        t,
        `<div style="text-align:center">
          <p style="margin:0;font-size:10px;font-weight:800;letter-spacing:0.3em;text-transform:uppercase;color:${t.muted}">The Autumn Edit</p>
          <h1 style="margin:12px 0 0;font-family:${t.head};font-size:36px;line-height:1.1;color:${t.ink}">Objects with a longer life</h1>
          <p style="margin:12px auto 0;max-width:340px;font-size:13px;line-height:1.75;color:${t.muted}">Fewer things, chosen well. Made by hand in our studio and shipped in recycled packaging.</p>
          <div style="margin-top:20px">${btn(t, 'Shop the edit')}</div>
          ${photo('https://images.unsplash.com/photo-1512436991641-6745cdb1723f?auto=format&fit=crop&w=1200&q=70', `height:190px;margin-top:26px;border:6px solid ${t.surface};box-shadow:${t.shadow}`)}
        </div>`,
        { pad: '40px 22px 34px' }
      )
    ),
    variant('slate', 'hero-panel', 'Split panel', 'Copy beside a soft visual card', (t) =>
      section(
        t,
        `<div style="display:flex;flex-wrap:wrap;gap:22px;align-items:center">
          <div style="flex:1 1 260px">
            ${eyebrow(t, 'For product teams')}
            <h1 style="margin:0;font-family:${t.head};font-size:31px;line-height:1.1;letter-spacing:-0.03em;color:${t.ink}">Everything your team needs, in one calm place</h1>
            ${body(t, 'Plan the work, ship the release and keep everyone aligned without another status meeting.', 'font-size:13.5px')}
            <div style="margin-top:20px">${btn(t, 'Start free')}</div>
          </div>
          <div style="flex:1 1 220px;min-height:220px;border-radius:${t.radius};background:${t.grad};border:1px solid ${t.line};padding:18px;display:flex;flex-direction:column;justify-content:flex-end;gap:8px">
            <div style="height:10px;width:64%;border-radius:999px;background:rgba(15,118,110,0.28)"></div>
            <div style="height:10px;width:86%;border-radius:999px;background:rgba(15,118,110,0.18)"></div>
            <div style="height:10px;width:48%;border-radius:999px;background:rgba(15,118,110,0.12)"></div>
          </div>
        </div>`,
        { pad: '38px 22px' }
      )
    ),
    variant('neon', 'hero-midnight', 'Midnight glow', 'Dark hero with a lime accent', (t) =>
      section(
        t,
        `<div style="text-align:center">
          <span style="display:inline-block;padding:5px 12px;border:1px solid rgba(163,245,78,0.3);border-radius:999px;background:${t.soft};font-size:10px;font-weight:800;letter-spacing:0.16em;text-transform:uppercase;color:${t.accent}">Now in beta</span>
          <h1 style="margin:16px 0 0;font-family:${t.head};font-size:35px;line-height:1.05;letter-spacing:-0.035em;color:${t.ink}">Ship faster than<br />yesterday</h1>
          <p style="margin:14px auto 0;max-width:340px;font-size:13.5px;line-height:1.7;color:${t.muted}">A developer-first toolkit for teams that would rather build than configure.</p>
          <div style="display:flex;flex-wrap:wrap;justify-content:center;gap:10px;margin-top:22px">${btn(t, 'Start building')}${btn(t, 'Read the docs', { ghost: true })}</div>
        </div>`,
        { pad: '46px 22px 40px', bg: t.grad }
      )
    ),
  ],

  'hero-split': [
    variant('aurora', 'split-visual', 'Copy + visual', 'Copy on the left, soft panel on the right', (t) =>
      section(
        t,
        `<div style="display:flex;flex-wrap:wrap;gap:24px;align-items:center">
          <div style="flex:1 1 270px">
            ${tag(t, 'New')}
            <h1 style="margin:14px 0 0;font-family:${t.head};font-size:30px;line-height:1.1;letter-spacing:-0.03em;color:${t.ink}">A calmer way to get things done</h1>
            ${body(t, 'Explain the outcome in one clear sentence, then invite people to try it.', 'font-size:13.5px')}
            <div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:20px">${btn(t, 'Start free')}${btn(t, 'See how it works', { ghost: true })}</div>
            ${trust(t)}
          </div>
          <div style="flex:1 1 260px;min-height:240px;border-radius:${t.radius};background:${t.grad};box-shadow:${t.shadow}"></div>
        </div>`,
        { pad: '38px 22px' }
      )
    ),
    variant('maison', 'split-image', 'Image + story', 'Photograph beside serif copy', (t) =>
      section(
        t,
        `<div style="display:flex;flex-wrap:wrap;gap:22px;align-items:center">
          ${photo('https://images.unsplash.com/photo-1503602642458-232111445657?auto=format&fit=crop&w=900&q=70', `flex:1 1 240px;height:260px;border-radius:${t.radius}`)}
          <div style="flex:1 1 240px">
            ${eyebrow(t, 'Our workshop')}
            <h1 style="margin:0;font-family:${t.head};font-size:30px;line-height:1.12;color:${t.ink}">Made by hand, one piece at a time</h1>
            <p style="margin:12px 0 0;font-size:13px;line-height:1.8;color:${t.muted}">Every order is finished in our studio, signed and packed by the person who made it.</p>
            <div style="margin-top:18px">${btn(t, 'Meet the makers')}</div>
          </div>
        </div>`,
        { pad: '36px 22px' }
      )
    ),
    variant('noir', 'split-stats', 'Editorial + stats', 'Dark split with gold figures', (t) =>
      section(
        t,
        `<div style="display:flex;flex-wrap:wrap;gap:24px;align-items:center">
          <div style="flex:1 1 260px">
            ${eyebrow(t, 'The atelier')}
            <h1 style="margin:0;font-family:${t.head};font-size:32px;line-height:1.08;color:${t.ink}">Crafted for the long view</h1>
            <p style="margin:12px 0 0;font-size:13px;line-height:1.8;color:${t.muted}">Limited runs, natural materials and a repair service that keeps every piece in use.</p>
            <div style="margin-top:18px">${btn(t, 'Book a consultation')}</div>
          </div>
          <div style="flex:1 1 220px;display:grid;grid-template-columns:repeat(2,1fr);gap:14px;padding:20px;border:1px solid ${t.line};border-radius:${t.radius};background:${t.surface}">
            ${[
              ['12k', 'Pieces made'],
              ['4.9', 'Average rating'],
              ['99%', 'Would reorder'],
              ['18', 'Artisans'],
            ]
              .map(([value, label]) => `<div><p style="margin:0;font-family:${t.head};font-size:24px;color:${t.accent}">${value}</p><p style="margin:4px 0 0;font-size:10px;letter-spacing:0.12em;text-transform:uppercase;color:${t.muted}">${label}</p></div>`)
              .join('')}
          </div>
        </div>`,
        { pad: '40px 22px' }
      )
    ),
    variant('slate', 'split-capture', 'Copy + signup', 'Hero beside a compact form', (t) =>
      section(
        t,
        `<div style="display:flex;flex-wrap:wrap;gap:22px;align-items:center">
          <div style="flex:1 1 250px">
            ${eyebrow(t, 'Early access')}
            <h1 style="margin:0;font-family:${t.head};font-size:30px;line-height:1.12;letter-spacing:-0.03em;color:${t.ink}">Get the keys before everyone else</h1>
            ${body(t, 'Join the waitlist and we will send one email when your workspace is ready.', 'font-size:13px')}
          </div>
          ${card(
            t,
            `<p style="margin:0 0 4px;font-size:13px;font-weight:700;color:${t.ink}">Request access</p>
             <p style="margin:0 0 12px;font-size:11.5px;color:${t.muted}">No card required.</p>
             <div style="display:grid;gap:8px">
               <input type="email" placeholder="you@example.com" style="width:100%;padding:10px 12px;border:1px solid ${t.line};border-radius:${t.pill};font-size:12.5px;color:${t.ink};background:${t.bg}" />
               <button type="button" style="padding:11px;border:0;border-radius:${t.pill};background:${t.accent};color:${t.accentInk};font-size:12.5px;font-weight:700">Join the waitlist</button>
             </div>`,
            'flex:1 1 220px'
          )}
        </div>`,
        { pad: '36px 22px' }
      )
    ),
    variant('neon', 'split-mock', 'Product mock', 'Copy with a dark product panel', (t) =>
      section(
        t,
        `<div style="display:flex;flex-wrap:wrap;gap:22px;align-items:center">
          <div style="flex:1 1 260px">
            <span style="font-size:10px;font-weight:800;letter-spacing:0.2em;text-transform:uppercase;color:${t.accent}">Console 2.0</span>
            <h1 style="margin:12px 0 0;font-family:${t.head};font-size:31px;line-height:1.08;letter-spacing:-0.03em;color:${t.ink}">One dashboard for the whole stack</h1>
            <p style="margin:12px 0 0;font-size:13px;line-height:1.75;color:${t.muted}">Logs, deploys and alerts in a single dark surface that stays out of the way.</p>
            <div style="margin-top:20px">${btn(t, 'Open the console')}</div>
          </div>
          <div style="flex:1 1 240px;padding:14px;border:1px solid ${t.line};border-radius:${t.radius};background:${t.surface};box-shadow:0 0 0 1px rgba(163,245,78,0.08),${t.shadow}">
            <div style="display:flex;gap:5px;margin-bottom:10px">${['#FF5F57', '#FEBC2E', '#28C840'].map((color) => `<span style="width:7px;height:7px;border-radius:999px;background:${color}"></span>`).join('')}</div>
            ${['build · passed', 'deploy · 42s', 'uptime · 99.99%'].map((line) => `<div style="display:flex;justify-content:space-between;padding:8px 10px;margin-bottom:6px;border-radius:8px;background:${t.bg};font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:10.5px;color:${t.muted}"><span>${line.split(' · ')[0]}</span><span style="color:${t.accent}">${line.split(' · ')[1]}</span></div>`).join('')}
          </div>
        </div>`,
        { pad: '40px 22px' }
      )
    ),
  ],

  cta: [
    variant('aurora', 'cta-gradient', 'Gradient card', 'Centred invitation on a soft gradient', (t) =>
      section(
        t,
        `<div style="text-align:center">
          <h2 style="margin:0;font-family:${t.head};font-size:25px;letter-spacing:-0.025em;color:${t.ink}">Ready when you are</h2>
          ${body(t, 'Start free, keep your work, upgrade only when it pays for itself.', 'max-width:330px;margin-left:auto;margin-right:auto')}
          <div style="margin-top:18px">${btn(t, 'Create your account')}</div>
        </div>`,
        { pad: '34px 22px', bg: t.grad, extra: `border-radius:${t.radius}` }
      )
    ),
    variant('noir', 'cta-band', 'Gold band', 'Dark closing band with a gold action', (t) =>
      section(
        t,
        `<div style="display:flex;flex-wrap:wrap;gap:16px;align-items:center;justify-content:space-between">
          <div style="flex:1 1 240px">
            <h2 style="margin:0;font-family:${t.head};font-size:24px;color:${t.ink}">Join the next release</h2>
            <p style="margin:8px 0 0;font-size:12.5px;line-height:1.7;color:${t.muted}">Twelve places left in this season's run.</p>
          </div>
          ${btn(t, 'Reserve your place')}
        </div>`,
        { pad: '30px 22px' }
      )
    ),
    variant('maison', 'cta-atelier', 'Framed note', 'Cream card with a fine border', (t) =>
      section(
        t,
        `<div style="padding:28px 22px;border:1px solid ${t.line};background:${t.surface};text-align:center">
          <p style="margin:0;font-size:10px;font-weight:800;letter-spacing:0.3em;text-transform:uppercase;color:${t.muted}">Private view</p>
          <h2 style="margin:10px 0 0;font-family:${t.head};font-size:26px;color:${t.ink}">Come see it in person</h2>
          <p style="margin:10px auto 0;max-width:320px;font-size:12.5px;line-height:1.8;color:${t.muted}">Book a quiet hour in the studio and we will walk you through every piece.</p>
          <div style="margin-top:18px">${btn(t, 'Book a visit')}</div>
        </div>`,
        { pad: '28px 20px' }
      )
    ),
    variant('slate', 'cta-split', 'Split actions', 'Copy left, two actions right', (t) =>
      section(
        t,
        `<div style="display:flex;flex-wrap:wrap;gap:16px;align-items:center;justify-content:space-between">
          <div style="flex:1 1 240px">
            ${heading(t, 'Bring your team along', '22px')}
            ${body(t, 'Free for small teams, simple pricing as you grow.', 'font-size:12.5px')}
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:8px">${btn(t, 'Start free')}${btn(t, 'Talk to sales', { ghost: true })}</div>
        </div>`,
        { pad: '30px 22px', bg: t.surface }
      )
    ),
    variant('neon', 'cta-glass', 'Glass invitation', 'Frosted card with a lime action', (t) =>
      section(
        t,
        `<div style="padding:28px 22px;border:1px solid rgba(163,245,78,0.24);border-radius:${t.radius};background:linear-gradient(150deg,rgba(163,245,78,0.10),rgba(14,21,38,0.9));text-align:center">
          <h2 style="margin:0;font-family:${t.head};font-size:25px;letter-spacing:-0.03em;color:${t.ink}">Your first deploy is 60 seconds away</h2>
          <p style="margin:10px auto 0;max-width:320px;font-size:12.5px;line-height:1.7;color:${t.muted}">No credit card, no sales call. Just the CLI and a repository.</p>
          <div style="margin-top:18px">${btn(t, 'Start building')}</div>
        </div>`,
        { pad: '26px 20px' }
      )
    ),
  ],
};
