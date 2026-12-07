import { variant, section, eyebrow, heading, body, btn, card, tag } from './themes';

const field = (t, placeholder, type = 'text') =>
  `<input type="${type}" placeholder="${placeholder}" style="width:100%;padding:11px 13px;border:1px solid ${t.line};border-radius:${t.pill};font-size:12.5px;color:${t.ink};background:${t.surface}" />`;

const textarea = (t, placeholder) =>
  `<textarea rows="3" placeholder="${placeholder}" style="width:100%;padding:11px 13px;border:1px solid ${t.line};border-radius:${t.pill};font-size:12.5px;color:${t.ink};background:${t.surface};resize:vertical"></textarea>`;

export default {
  form: [
    variant('aurora', 'form-card', 'Card form', 'Name, email and message in a card', (t) =>
      section(
        t,
        card(
          t,
          `${heading(t, 'Stay in touch', '18px')}${body(t, 'We reply within one working day.', 'font-size:12px;margin-bottom:12px')}
           <div style="display:grid;gap:8px">${field(t, 'Your name')}${field(t, 'you@example.com', 'email')}${textarea(t, 'How can we help?')}</div>
           <div style="margin-top:12px">${btn(t, 'Send message', { block: true })}</div>`,
          'padding:20px'
        ),
        { pad: '26px 22px' }
      )
    ),
    variant('slate', 'form-split', 'Split contact', 'Details beside a compact form', (t) =>
      section(
        t,
        `<div style="display:flex;flex-wrap:wrap;gap:18px">
          <div style="flex:1 1 180px">
            ${eyebrow(t, 'Contact')}
            ${heading(t, 'Tell us what you need', '20px')}
            <p style="margin:12px 0 0;font-size:12px;line-height:1.8;color:${t.muted}">hello@myapp.com</p>
            <p style="margin:4px 0 0;font-size:12px;line-height:1.8;color:${t.muted}">+27 21 555 0123</p>
            <p style="margin:4px 0 0;font-size:12px;line-height:1.8;color:${t.muted}">Mon–Fri, 9–5</p>
          </div>
          <div style="flex:1 1 220px;display:grid;gap:8px">${field(t, 'Your name')}${field(t, 'you@example.com', 'email')}${textarea(t, 'A short message')}${btn(t, 'Send', { block: true })}</div>
        </div>`,
        { pad: '28px 22px', bg: t.surface }
      )
    ),
    variant('noir', 'form-dark', 'Dark enquiry', 'Charcoal panel with a gold action', (t) =>
      section(
        t,
        `<div style="padding:22px;border:1px solid ${t.line};border-radius:${t.radius};background:${t.surface}">
          ${eyebrow(t, 'Enquiries')}
          <p style="margin:0 0 14px;font-family:${t.head};font-size:19px;color:${t.ink}">Request a private appointment</p>
          <div style="display:grid;gap:9px">${field(t, 'Full name')}${field(t, 'you@example.com', 'email')}${textarea(t, 'Tell us a little more')}</div>
          <div style="margin-top:14px">${btn(t, 'Send request', { block: true })}</div>
        </div>`,
        { pad: '28px 22px' }
      )
    ),
    variant('maison', 'form-atelier', 'Atelier form', 'Fine border with serif labels', (t) =>
      section(
        t,
        `<div style="padding:22px;border:1px solid ${t.line};background:${t.surface}">
          <p style="margin:0;font-size:10px;font-weight:800;letter-spacing:0.3em;text-transform:uppercase;color:${t.muted}">Write to us</p>
          <p style="margin:8px 0 16px;font-family:${t.head};font-size:19px;color:${t.ink}">We read every message</p>
          <div style="display:grid;gap:10px">
            <div>${field(t, 'Name')}</div>
            <div>${field(t, 'Email', 'email')}</div>
            <div>${textarea(t, 'Your message')}</div>
          </div>
          <div style="margin-top:14px">${btn(t, 'Send message', { block: true })}</div>
        </div>`,
        { pad: '26px 20px' }
      )
    ),
    variant('neon', 'form-glass', 'Glass form', 'Frosted panel with a lime action', (t) =>
      section(
        t,
        `<div style="padding:20px;border:1px solid rgba(163,245,78,0.24);border-radius:${t.radius};background:${t.surface}">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:10px">
            <p style="margin:0;font-size:13px;font-weight:700;color:${t.ink}">Start a conversation</p>
            ${tag(t, 'Fast reply')}
          </div>
          <div style="display:grid;gap:8px;margin-top:12px">${field(t, 'you@example.com', 'email')}${textarea(t, 'What are you building?')}</div>
          <div style="margin-top:12px">${btn(t, 'Send it over', { block: true })}</div>
        </div>`,
        { pad: '26px 22px' }
      )
    ),
  ],

  newsletter: [
    variant('aurora', 'newsletter-gradient', 'Gradient signup', 'Soft card with one field', (t) =>
      section(
        t,
        `<div style="padding:22px;border-radius:${t.radius};background:${t.grad};text-align:center">
          <p style="margin:0;font-size:17px;font-weight:800;letter-spacing:-0.02em;color:${t.ink}">Get the good stuff</p>
          <p style="margin:6px 0 0;font-size:12px;line-height:1.6;color:${t.muted}">One short email a month. No noise.</p>
          <div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:14px">
            ${field(t, 'you@example.com', 'email')}
            <span style="flex:none">${btn(t, 'Subscribe')}</span>
          </div>
        </div>`,
        { pad: '22px' }
      )
    ),
    variant('noir', 'newsletter-band', 'Dark band', 'Charcoal strip with a gold button', (t) =>
      section(
        t,
        `<div style="display:flex;flex-wrap:wrap;gap:14px;align-items:center;justify-content:space-between">
          <div style="flex:1 1 200px">
            <p style="margin:0;font-family:${t.head};font-size:19px;color:${t.ink}">The monthly letter</p>
            <p style="margin:5px 0 0;font-size:12px;line-height:1.7;color:${t.muted}">New pieces, notes from the studio.</p>
          </div>
          <div style="flex:1 1 220px;display:flex;gap:8px">${field(t, 'you@example.com', 'email')}${btn(t, 'Join')}</div>
        </div>`,
        { pad: '28px 22px' }
      )
    ),
    variant('slate', 'newsletter-inline', 'Inline row', 'A single quiet line with a field', (t) =>
      section(
        t,
        `<div style="display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between">
          <p style="margin:0;font-size:13px;font-weight:700;color:${t.ink}">Get product notes once a month</p>
          <div style="display:flex;gap:6px;flex:1 1 220px">${field(t, 'you@example.com', 'email')}${btn(t, 'Subscribe')}</div>
        </div>`,
        { pad: '24px 22px', bg: t.surface }
      )
    ),
    variant('maison', 'newsletter-note', 'Atelier note', 'Cream panel with a fine rule', (t) =>
      section(
        t,
        `<div style="padding:24px;border:1px solid ${t.line};background:${t.surface};text-align:center">
          <p style="margin:0;font-size:10px;font-weight:800;letter-spacing:0.3em;text-transform:uppercase;color:${t.muted}">Correspondence</p>
          <p style="margin:10px 0 0;font-family:${t.head};font-size:21px;color:${t.ink}">Letters from the studio</p>
          <p style="margin:8px auto 0;max-width:300px;font-size:12px;line-height:1.8;color:${t.muted}">Four notes a year, written by hand and sent before anything goes public.</p>
          <div style="display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin-top:16px">${field(t, 'you@example.com', 'email')}${btn(t, 'Subscribe')}</div>
        </div>`,
        { pad: '24px 20px' }
      )
    ),
    variant('neon', 'newsletter-glass', 'Glass capture', 'Frosted panel with a lime action', (t) =>
      section(
        t,
        `<div style="padding:22px;border:1px solid rgba(163,245,78,0.24);border-radius:${t.radius};background:linear-gradient(150deg,rgba(163,245,78,0.10),rgba(14,21,38,0.9))">
          <p style="margin:0;font-size:14px;font-weight:700;color:${t.ink}">Join 3,200 developers</p>
          <p style="margin:5px 0 0;font-size:12px;line-height:1.7;color:${t.muted}">One email each release. Unsubscribe in a click.</p>
          <div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:14px">${field(t, 'you@example.com', 'email')}${btn(t, 'Subscribe')}</div>
        </div>`,
        { pad: '24px 22px' }
      )
    ),
  ],
};
