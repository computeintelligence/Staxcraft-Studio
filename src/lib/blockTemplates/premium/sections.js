import { section, heading, btn, avatar, tag } from '../themes';
import { make, lab, hair } from './systems';

/** Content blocks: titles, copy, actions, proof and pricing. */
export default {
  heading: make('heading', 'section title', (s) =>
    `<div style="padding:26px 22px 8px;background:${s.bg};font-family:${s.font};text-align:${s.align}">
      ${lab(s, 'The collection')}
      <h2 style="margin:9px 0 0;font-family:${s.head};font-size:26px;line-height:1.12;letter-spacing:-0.025em;color:${s.ink}">Everyday pieces, quietly made</h2>
      ${hair(s, 'margin-top:14px')}
    </div>`
  ),

  paragraph: make('paragraph', 'copy', (s) =>
    `<div style="padding:8px 22px 22px;background:${s.bg};font-family:${s.font};text-align:${s.align}">
      <p style="margin:0 auto;max-width:${s.align === 'center' ? '440px' : '520px'};font-size:13px;line-height:1.8;color:${s.muted}">We keep the range small on purpose. Each piece is made in our studio, checked by hand and packed in recycled paper — so what arrives is what you saw.</p>
    </div>`
  ),

  button: make('button', 'action', (s) =>
    `<div style="padding:14px 22px 24px;background:${s.bg};font-family:${s.font};text-align:${s.align}">${btn(
      s,
      'Book a visit'
    )}</div>`
  ),

  features: make('features', 'features', (s) =>
    section(
      s,
      `<div style="max-width:460px;${s.align === 'center' ? 'margin:0 auto;text-align:center' : ''}">
        ${lab(s, 'Why us')}
        ${heading(s, 'Built to be lived with', '24px', 'margin-top:10px')}
      </div>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:16px;margin-top:20px">
        ${[
          ['01', 'Made by hand', 'Every piece is finished and checked in the studio.'],
          ['02', 'Shipped in days', 'Packed the same week, tracked all the way.'],
          ['03', 'Kept for years', 'Solid materials and parts we can replace.'],
        ]
          .map(
            ([number, title, copy]) => `<div style="padding-top:12px;border-top:2px solid ${s.accent}">
              ${lab(s, number)}
              <h3 style="margin:8px 0 0;font-family:${s.head};font-size:15px;color:${s.ink}">${title}</h3>
              <p style="margin:6px 0 0;font-size:12.5px;line-height:1.7;color:${s.muted}">${copy}</p>
            </div>`
          )
          .join('')}
      </div>`,
      { pad: '32px 22px' }
    )
  ),

  stats: make('stats', 'numbers', (s) =>
    section(
      s,
      `<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:12px;text-align:${s.align}">
        ${[
          ['12', 'Years in the studio'],
          ['40k', 'Pieces shipped'],
          ['98%', 'Would buy again'],
        ]
          .map(
            ([value, label]) => `<div>
              <p style="margin:0;font-family:${s.head};font-size:26px;line-height:1;letter-spacing:-0.03em;color:${s.accent}">${value}</p>
              <p style="margin:6px 0 0;font-size:10px;font-weight:700;letter-spacing:${s.eyebrow};text-transform:uppercase;color:${s.muted}">${label}</p>
            </div>`
          )
          .join('')}
      </div>`,
      { pad: '26px 22px', bg: s.surface }
    )
  ),

  testimonials: make('testimonials', 'quotes', (s) =>
    section(
      s,
      `<div style="text-align:${s.align}">${lab(s, 'Kind words')}</div>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:12px;margin-top:16px">
        ${[
          ['Maya Roth', 'Studio North', 'The finish is better than anything I have bought in a decade.'],
          ['Jonas Pike', 'Pike & Co', 'Ordered on Monday, in my hands by Friday. No fuss.'],
          ['Anele M.', 'Homeowner', 'It has taken daily use and still looks new.'],
        ]
          .map(
            ([name, role, quote]) => `<figure style="margin:0;padding:18px;border:1px solid ${s.line};border-radius:${s.radius};background:${s.surface}">
              <p style="margin:0;font-family:${s.head};font-size:13.5px;line-height:1.7;color:${s.ink}">“${quote}”</p>
              <figcaption style="margin-top:14px;display:flex;align-items:center;gap:9px">
                ${avatar(s, name.charAt(0))}
                <span>
                  <span style="display:block;font-size:11.5px;font-weight:700;color:${s.ink}">${name}</span>
                  <span style="display:block;font-size:10.5px;color:${s.muted}">${role}</span>
                </span>
              </figcaption>
            </figure>`
          )
          .join('')}
      </div>`,
      { pad: '32px 22px' }
    )
  ),

  pricing: make('pricing', 'plans', (s) =>
    section(
      s,
      `<div style="max-width:420px;${s.align === 'center' ? 'margin:0 auto;text-align:center' : ''}">
        ${lab(s, 'Simple pricing')}
        ${heading(s, 'One price, no surprises', '24px', 'margin-top:10px')}
      </div>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:12px;margin-top:18px">
        ${[
          ['Starter', '$19', 'For a single site and a single person.', 'Get started', false],
          ['Studio', '$49', 'For teams shipping something every week.', 'Choose Studio', true],
        ]
          .map(
            ([name, price, copy, action, featured]) => `<div style="padding:20px;border:1px solid ${
              featured ? s.accent : s.line
            };border-radius:${s.radius};background:${s.surface};box-shadow:${featured ? s.shadow : 'none'}">
              <div style="display:flex;align-items:center;justify-content:space-between;gap:8px">
                <span style="font-size:10.5px;font-weight:800;letter-spacing:${s.eyebrow};text-transform:uppercase;color:${s.muted}">${name}</span>
                ${featured ? tag(s, 'Popular') : ''}
              </div>
              <p style="margin:12px 0 0;font-family:${s.head};font-size:30px;line-height:1;letter-spacing:-0.03em;color:${s.ink}">${price}<span style="font-size:12px;font-weight:600;color:${s.muted}"> /mo</span></p>
              <p style="margin:8px 0 0;font-size:12px;line-height:1.65;color:${s.muted}">${copy}</p>
              <div style="margin-top:16px">${btn(s, action, { block: true, ghost: !featured })}</div>
            </div>`
          )
          .join('')}
      </div>`,
      { pad: '32px 22px' }
    )
  ),

  faq: make('faq', 'questions', (s) =>
    section(
      s,
      `<div style="max-width:520px;${s.align === 'center' ? 'margin:0 auto;' : ''}">
        ${lab(s, 'Questions')}
        ${heading(s, 'Answers before you ask', '24px', 'margin-top:10px')}
        <div style="margin-top:16px">
          ${[
            ['How long does delivery take?', 'Most orders leave the studio within three working days.'],
            ['Can I return a piece?', 'Yes — 30 days, unused and in its original packaging.'],
            ['Do you take commissions?', 'A small number each season. Write to us with your idea.'],
          ]
            .map(
              ([question, answer], index) => `<div style="padding:14px 0;${
                index ? `border-top:1px solid ${s.line};` : ''
              }">
                <p style="margin:0;display:flex;justify-content:space-between;gap:12px;font-size:13px;font-weight:700;color:${s.ink}">${question}<span style="color:${s.accent};font-weight:800">+</span></p>
                <p style="margin:6px 0 0;font-size:12.5px;line-height:1.7;color:${s.muted}">${answer}</p>
              </div>`
            )
            .join('')}
        </div>
      </div>`,
      { pad: '32px 22px', bg: s.surface }
    )
  ),

  quote: make('quote', 'statement', (s) =>
    section(
      s,
      `<div style="max-width:480px;${s.align === 'center' ? 'margin:0 auto;text-align:center;' : ''}">
        <p style="margin:0;font-family:${s.head};font-size:24px;line-height:1.35;letter-spacing:-0.02em;color:${s.ink}">“The best things in a room are the ones you stop noticing.”</p>
        <p style="margin:14px 0 0;font-size:10px;font-weight:800;letter-spacing:${s.eyebrow};text-transform:uppercase;color:${s.muted}">Ilse Marais, founder</p>
      </div>`,
      { pad: '40px 22px', bg: s.grad }
    )
  ),

  team: make('team', 'people', (s) =>
    section(
      s,
      `<div style="text-align:${s.align}">${lab(s, 'The studio')}${heading(s, 'Four pairs of hands', '24px', 'margin-top:10px')}</div>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:12px;margin-top:18px">
        ${[
          ['Ilse Marais', 'Founder', 'IM'],
          ['Sipho Dube', 'Workshop', 'SD'],
          ['Nora Feld', 'Design', 'NF'],
          ['Tom Achterberg', 'Dispatch', 'TA'],
        ]
          .map(
            ([name, role, initials]) => `<div style="padding:16px;border:1px solid ${s.line};border-radius:${s.radius};background:${s.surface}">
              ${avatar(s, initials, 'width:40px;height:40px;font-size:12px')}
              <p style="margin:10px 0 0;font-size:12.5px;font-weight:700;color:${s.ink}">${name}</p>
              <p style="margin:2px 0 0;font-size:11px;color:${s.muted}">${role}</p>
            </div>`
          )
          .join('')}
      </div>`,
      { pad: '32px 22px' }
    )
  ),

  logos: make('logos', 'logo row', (s) =>
    section(
      s,
      `<div style="text-align:${s.align}">${lab(s, 'Stocked by')}</div>
      <div style="display:flex;flex-wrap:wrap;align-items:center;gap:18px;margin-top:14px;justify-content:${
        s.align === 'center' ? 'center' : 'flex-start'
      }">
        ${['Ferndale', 'Studio Nine', 'Kestrel', 'Marlow & Co']
          .map(
            (name) =>
              `<span style="font-family:${s.head};font-size:15px;font-weight:700;letter-spacing:-0.01em;color:${s.muted};opacity:0.85">${name}</span>`
          )
          .join('')}
      </div>`,
      { pad: '24px 22px', bg: s.surface }
    )
  ),
};
