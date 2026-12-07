import { variant, section, eyebrow, heading, body, btn, card, grid, row, avatar, stars, tag, photo } from './themes';

const chip = (t, label) =>
  `<span style="display:grid;place-items:center;width:34px;height:34px;border-radius:11px;background:${t.soft};color:${t.accent};font-size:12px;font-weight:800">${label}</span>`;

export default {
  features: [
    variant('aurora', 'features-cards', 'Three cards', 'Numbered cards on a soft page', (t) =>
      section(
        t,
        `${heading(t, 'Everything you need')}${body(t, 'A few words on why this matters.', 'margin-bottom:16px')}
         ${grid(
           ['Fast by default', 'Works offline', 'Ship everywhere']
             .map(
               (title, index) => `<article style="padding:18px;border:1px solid ${t.line};border-radius:${t.radius};background:${t.surface};box-shadow:${t.shadow}">
                 ${chip(t, `0${index + 1}`)}
                 <h3 style="margin:12px 0 0;font-size:14.5px;color:${t.ink}">${title}</h3>
                 <p style="margin:5px 0 0;font-size:12.5px;line-height:1.65;color:${t.muted}">One short line that explains the benefit.</p>
               </article>`
             )
             .join('')
         )}`,
        { pad: '30px 22px' }
      )
    ),
    variant('slate', 'features-list', 'Icon list', 'Two columns of quiet rows', (t) =>
      section(
        t,
        `${eyebrow(t, 'Why teams switch')}${heading(t, 'Small things, done properly', '24px')}
         <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:14px 22px;margin-top:18px">
           ${['No setup required', 'Works with your stack', 'Private by default', 'Support that answers']
             .map(
               (title) => `<div style="display:flex;gap:10px;padding-top:12px;border-top:1px solid ${t.line}">
                 <span style="margin-top:5px;width:7px;height:7px;flex:none;border-radius:999px;background:${t.accent}"></span>
                 <div><p style="margin:0;font-size:13px;font-weight:700;color:${t.ink}">${title}</p><p style="margin:4px 0 0;font-size:12px;line-height:1.6;color:${t.muted}">A short supporting line.</p></div>
               </div>`
             )
             .join('')}
         </div>`,
        { pad: '30px 22px' }
      )
    ),
    variant('noir', 'features-gold', 'Dark numerals', 'Charcoal cards with gold figures', (t) =>
      section(
        t,
        `${eyebrow(t, 'The details')}${heading(t, 'Made to a different standard', '26px')}
         <div style="margin-top:18px;display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:12px">
           ${['Materials', 'Method', 'Longevity']
             .map(
               (title, index) => `<article style="padding:20px;border:1px solid ${t.line};border-radius:${t.radius};background:${t.surface}">
                 <p style="margin:0;font-family:${t.head};font-size:26px;color:${t.accent}">0${index + 1}</p>
                 <h3 style="margin:10px 0 0;font-family:${t.head};font-size:17px;color:${t.ink}">${title}</h3>
                 <p style="margin:6px 0 0;font-size:12px;line-height:1.75;color:${t.muted}">A considered line about this promise.</p>
               </article>`
             )
             .join('')}
         </div>`,
        { pad: '32px 22px' }
      )
    ),
    variant('maison', 'features-ruled', 'Ruled list', 'Editorial rows under fine rules', (t) =>
      section(
        t,
        `${heading(t, 'What goes into every piece', '28px')}
         <div style="margin-top:16px">
           ${['Natural materials', 'Made in small runs', 'Repaired, not replaced', 'Shipped plastic-free']
             .map(
               (title, index) => `<div style="display:flex;gap:14px;align-items:baseline;padding:14px 0;border-top:1px solid ${t.line}">
                 <span style="font-size:10px;letter-spacing:0.2em;color:${t.muted}">0${index + 1}</span>
                 <div><p style="margin:0;font-family:${t.head};font-size:17px;color:${t.ink}">${title}</p><p style="margin:4px 0 0;font-size:12px;line-height:1.75;color:${t.muted}">One sentence of detail, kept short.</p></div>
               </div>`
             )
             .join('')}
         </div>`,
        { pad: '32px 22px' }
      )
    ),
    variant('neon', 'features-glass', 'Glass grid', 'Four frosted panels with lime tags', (t) =>
      section(
        t,
        `<span style="font-size:10px;font-weight:800;letter-spacing:0.2em;text-transform:uppercase;color:${t.accent}">Capabilities</span>
         <h2 style="margin:12px 0 18px;font-family:${t.head};font-size:25px;letter-spacing:-0.03em;color:${t.ink}">Built for the way you actually work</h2>
         <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:10px">
           ${['Realtime', 'Self-hosted', 'Zero config', 'Open source']
             .map(
               (title) => `<article style="padding:16px;border:1px solid ${t.line};border-radius:${t.radius};background:${t.surface}">
                 ${tag(t, title)}
                 <p style="margin:12px 0 0;font-size:12px;line-height:1.7;color:${t.muted}">A short line about what this unlocks.</p>
               </article>`
             )
             .join('')}
         </div>`,
        { pad: '32px 22px' }
      )
    ),
  ],

  stats: [
    variant('aurora', 'stats-cards', 'Stat cards', 'Three soft cards with big figures', (t) =>
      section(
        t,
        grid(
          [
            ['12k', 'Downloads'],
            ['4.9', 'Average rating'],
            ['99%', 'Uptime'],
          ]
            .map(
              ([value, label]) => `<div style="padding:20px;border:1px solid ${t.line};border-radius:${t.radius};background:${t.surface};text-align:center">
                <p style="margin:0;font-size:28px;font-weight:800;letter-spacing:-0.03em;color:${t.ink}">${value}</p>
                <p style="margin:4px 0 0;font-size:10.5px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;color:${t.muted}">${label}</p>
              </div>`
            )
            .join(''),
          'repeat(auto-fit,minmax(130px,1fr))'
        ),
        { pad: '24px 22px' }
      )
    ),
    variant('noir', 'stats-band', 'Dark band', 'Four figures on charcoal', (t) =>
      section(
        t,
        `<div style="display:flex;flex-wrap:wrap;gap:18px;justify-content:space-between">
          ${[
            ['12k', 'Pieces made'],
            ['4.9', 'Rating'],
            ['99%', 'Reorder'],
            ['18', 'Artisans'],
          ]
            .map(
              ([value, label]) => `<div style="flex:1 1 100px;text-align:center">
                <p style="margin:0;font-family:${t.head};font-size:26px;color:${t.accent}">${value}</p>
                <p style="margin:5px 0 0;font-size:9.5px;font-weight:700;letter-spacing:0.2em;text-transform:uppercase;color:${t.muted}">${label}</p>
              </div>`
            )
            .join('')}
        </div>`,
        { pad: '28px 22px' }
      )
    ),
    variant('maison', 'stats-simple', 'Serif figures', 'Editorial numbers with rules', (t) =>
      section(
        t,
        `<div style="display:flex;flex-wrap:wrap;gap:22px">
          ${[
            ['2,400', 'orders shipped'],
            ['12', 'years in the studio'],
            ['96%', 'would buy again'],
          ]
            .map(
              ([value, label]) => `<div style="flex:1 1 120px;padding-top:12px;border-top:1px solid ${t.ink}">
                <p style="margin:0;font-family:${t.head};font-size:27px;color:${t.ink}">${value}</p>
                <p style="margin:4px 0 0;font-size:11.5px;color:${t.muted}">${label}</p>
              </div>`
            )
            .join('')}
        </div>`,
        { pad: '30px 22px' }
      )
    ),
    variant('slate', 'stats-divided', 'Divided row', 'Figures split by hairlines', (t) =>
      section(
        t,
        `<div style="display:flex;flex-wrap:wrap;padding:18px 0;border-top:1px solid ${t.line};border-bottom:1px solid ${t.line}">
          ${[
            ['<2s', 'Time to first render'],
            ['38', 'Integrations'],
            ['24/7', 'Monitoring'],
          ]
            .map(
              ([value, label], index) => `<div style="flex:1 1 120px;padding:0 16px;${index ? `border-left:1px solid ${t.line};` : ''}">
                <p style="margin:0;font-size:24px;font-weight:800;letter-spacing:-0.03em;color:${t.ink}">${value}</p>
                <p style="margin:4px 0 0;font-size:11px;color:${t.muted}">${label}</p>
              </div>`
            )
            .join('')}
        </div>`,
        { pad: '26px 22px', bg: t.surface }
      )
    ),
    variant('neon', 'stats-glow', 'Glow band', 'Gradient band with lime figures', (t) =>
      section(
        t,
        `<div style="display:flex;flex-wrap:wrap;gap:16px;justify-content:space-around;padding:22px 16px;border:1px solid rgba(163,245,78,0.2);border-radius:${t.radius};background:linear-gradient(120deg,rgba(163,245,78,0.10),rgba(14,21,38,0.6))">
          ${[
            ['99.99%', 'Uptime'],
            ['42ms', 'p95 latency'],
            ['3.2k', 'Developers'],
          ]
            .map(
              ([value, label]) => `<div style="flex:1 1 100px;text-align:center">
                <p style="margin:0;font-size:25px;font-weight:800;letter-spacing:-0.03em;color:${t.accent}">${value}</p>
                <p style="margin:4px 0 0;font-size:10px;letter-spacing:0.16em;text-transform:uppercase;color:${t.muted}">${label}</p>
              </div>`
            )
            .join('')}
        </div>`,
        { pad: '26px 22px' }
      )
    ),
  ],

  testimonials: [
    variant('aurora', 'testimonials-cards', 'Two cards', 'Quotes with initials and roles', (t) =>
      section(
        t,
        `${heading(t, 'What people say', '22px')}
         <div style="margin-top:16px;display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px">
           ${[
             ['This changed how we launch. We shipped our app in a weekend.', 'Ava M.', 'Founder, Northwind'],
             ['Clean, quick, and my customers actually use it every day.', 'Jon T.', 'Owner, Corner Cafe'],
           ]
             .map(
               ([quote, name, role]) => `<figure style="margin:0;padding:18px;border:1px solid ${t.line};border-radius:${t.radius};background:${t.surface};box-shadow:${t.shadow}">
                 ${stars(t)}
                 <p style="margin:10px 0 0;font-size:13.5px;line-height:1.7;color:${t.ink}">“${quote}”</p>
                 <figcaption style="display:flex;align-items:center;gap:10px;margin-top:14px">
                   ${avatar(t, name.split(' ').map((part) => part[0]).join(''))}
                   <span><span style="display:block;font-size:12px;font-weight:700;color:${t.ink}">${name}</span><span style="display:block;font-size:11px;color:${t.muted}">${role}</span></span>
                 </figcaption>
               </figure>`
             )
             .join('')}
         </div>`,
        { pad: '30px 22px' }
      )
    ),
    variant('maison', 'testimonials-single', 'Single quote', 'One large serif testimonial', (t) =>
      section(
        t,
        `<div style="text-align:center">
          <p style="margin:0;font-family:${t.head};font-size:14px;letter-spacing:0.3em;color:${t.accent}">★★★★★</p>
          <blockquote style="margin:16px auto 0;max-width:430px;font-family:${t.head};font-size:22px;line-height:1.45;color:${t.ink}">“It feels like something made for us, not a template with our name on it.”</blockquote>
          <div style="display:flex;align-items:center;justify-content:center;gap:10px;margin-top:18px">
            ${avatar(t, 'EM')}
            <span style="font-size:11.5px;color:${t.muted}">Elena M. · Creative director</span>
          </div>
        </div>`,
        { pad: '36px 22px' }
      )
    ),
    variant('slate', 'testimonials-trio', 'Trio', 'Three compact reviews', (t) =>
      section(
        t,
        `${eyebrow(t, 'Customer notes')}
         <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px;margin-top:4px">
           ${[
             ['Setup took minutes.', 'Priya R.'],
             ['Support actually replies.', 'Tom B.'],
             ['Our team stopped arguing.', 'Lena K.'],
           ]
             .map(
               ([quote, name]) => `<div style="padding:16px;border:1px solid ${t.line};border-radius:${t.radius};background:${t.surface}">
                 ${stars(t)}
                 <p style="margin:10px 0 0;font-size:12.5px;line-height:1.65;color:${t.ink}">${quote}</p>
                 <p style="margin:10px 0 0;font-size:11px;font-weight:700;color:${t.muted}">${name}</p>
               </div>`
             )
             .join('')}
         </div>`,
        { pad: '28px 22px' }
      )
    ),
    variant('noir', 'testimonials-dark', 'Dark quote', 'Gold stars on charcoal', (t) =>
      section(
        t,
        `<div style="padding:24px;border:1px solid ${t.line};border-radius:${t.radius};background:${t.surface}">
          <p style="margin:0;font-size:12px;letter-spacing:0.2em;color:${t.accent}">★★★★★</p>
          <p style="margin:12px 0 0;font-family:${t.head};font-size:19px;line-height:1.6;color:${t.ink}">“The finish is extraordinary. It is the first thing guests ask about.”</p>
          <div style="display:flex;align-items:center;gap:10px;margin-top:16px;padding-top:14px;border-top:1px solid ${t.line}">
            ${avatar(t, 'MD')}
            <span style="font-size:11.5px;color:${t.muted}">Marta D. · Interior designer</span>
          </div>
        </div>`,
        { pad: '30px 22px' }
      )
    ),
    variant('neon', 'testimonials-glass', 'Glass row', 'Two frosted quotes side by side', (t) =>
      section(
        t,
        `<p style="margin:0 0 14px;font-size:10px;font-weight:800;letter-spacing:0.2em;text-transform:uppercase;color:${t.accent}">Trusted by builders</p>
         <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px">
           ${[
             ['Shipped our first app in a single afternoon.', 'Sam O.'],
             ['The DX is unreasonably good.', 'Ines V.'],
           ]
             .map(
               ([quote, name]) => `<figure style="margin:0;padding:16px;border:1px solid ${t.line};border-radius:${t.radius};background:${t.surface}">
                 <p style="margin:0;font-size:12.5px;line-height:1.7;color:${t.ink}">“${quote}”</p>
                 <figcaption style="margin-top:12px;font-size:11px;color:${t.muted}">${name}</figcaption>
               </figure>`
             )
             .join('')}
         </div>`,
        { pad: '28px 22px' }
      )
    ),
  ],

  pricing: [
    variant('aurora', 'pricing-two', 'Two plans', 'Starter and a highlighted pro plan', (t) =>
      section(
        t,
        `${heading(t, 'Simple pricing', '22px')}${body(t, 'Start free, upgrade when it pays for itself.', 'margin-bottom:16px')}
         <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:12px">
           ${[
             ['Starter', '$0', 'For one project', ['1 app', 'Community support', 'Basic analytics'], false],
             ['Pro', '$19', 'For growing teams', ['Unlimited apps', 'Priority support', 'Custom domains'], true],
           ]
             .map(
               ([name, price, note, items, featured]) => `<div style="padding:20px;border:1px solid ${featured ? t.accent : t.line};border-radius:${t.radius};background:${t.surface};box-shadow:${featured ? t.shadow : 'none'}">
                 <div style="display:flex;align-items:center;justify-content:space-between;gap:8px">
                   <p style="margin:0;font-size:12px;font-weight:800;letter-spacing:0.1em;text-transform:uppercase;color:${t.muted}">${name}</p>
                   ${featured ? tag(t, 'Popular') : ''}
                 </div>
                 <p style="margin:12px 0 0;font-size:30px;font-weight:800;letter-spacing:-0.04em;color:${t.ink}">${price}<span style="font-size:12px;font-weight:600;color:${t.muted}">/mo</span></p>
                 <p style="margin:4px 0 14px;font-size:11.5px;color:${t.muted}">${note}</p>
                 <div style="display:grid;gap:7px;margin-bottom:16px">${items.map((item) => `<span style="font-size:12px;color:${t.muted}">✓ ${item}</span>`).join('')}</div>
                 ${btn(t, 'Choose ' + name, { ghost: !featured, block: true })}
               </div>`
             )
             .join('')}
         </div>`,
        { pad: '30px 22px' }
      )
    ),
    variant('slate', 'pricing-three', 'Three plans', 'A quiet three-column comparison', (t) =>
      section(
        t,
        `<div style="text-align:center">${eyebrow(t, 'Pricing')}${heading(t, 'Pick a lane', '24px')}</div>
         <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin-top:18px">
           ${[
             ['Free', '$0'],
             ['Team', '$29'],
             ['Scale', '$99'],
           ]
             .map(
               ([name, price], index) => `<div style="padding:18px;border:1px solid ${index === 1 ? t.accent : t.line};border-radius:${t.radius};background:${t.surface}">
                 <p style="margin:0;font-size:11.5px;font-weight:700;color:${t.muted}">${name}</p>
                 <p style="margin:8px 0 12px;font-size:25px;font-weight:800;letter-spacing:-0.03em;color:${t.ink}">${price}</p>
                 <p style="margin:0 0 12px;font-size:11.5px;line-height:1.7;color:${t.muted}">Everything in the last tier, plus more seats and storage.</p>
                 ${btn(t, 'Start', { ghost: index !== 1, block: true })}
               </div>`
             )
             .join('')}
         </div>`,
        { pad: '30px 22px' }
      )
    ),
    variant('noir', 'pricing-luxe', 'Dark plans', 'Charcoal cards with gold pricing', (t) =>
      section(
        t,
        `${eyebrow(t, 'Membership')}${heading(t, 'Two ways to join', '26px')}
         <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:12px;margin-top:18px">
           ${[
             ['Atelier', '£24', 'Monthly'],
             ['Maison', '£240', 'Yearly · 2 months free'],
           ]
             .map(
               ([name, price, note], index) => `<div style="padding:22px;border:1px solid ${index ? t.accent : t.line};border-radius:${t.radius};background:${t.surface}">
                 <p style="margin:0;font-family:${t.head};font-size:18px;color:${t.ink}">${name}</p>
                 <p style="margin:12px 0 0;font-family:${t.head};font-size:30px;color:${t.accent}">${price}</p>
                 <p style="margin:4px 0 16px;font-size:11px;letter-spacing:0.1em;text-transform:uppercase;color:${t.muted}">${note}</p>
                 ${btn(t, 'Join ' + name, { ghost: !index, block: true })}
               </div>`
             )
             .join('')}
         </div>`,
        { pad: '32px 22px' }
      )
    ),
    variant('maison', 'pricing-single', 'Single plan', 'One considered offer with details', (t) =>
      section(
        t,
        `<div style="padding:26px;border:1px solid ${t.line};background:${t.surface};text-align:center">
          <p style="margin:0;font-size:10px;font-weight:800;letter-spacing:0.3em;text-transform:uppercase;color:${t.muted}">The service</p>
          <p style="margin:14px 0 0;font-family:${t.head};font-size:34px;color:${t.ink}">£1,200</p>
          <p style="margin:6px 0 0;font-size:12px;color:${t.muted}">One room, fully considered, in six weeks.</p>
          <div style="margin:18px auto 0;max-width:280px;text-align:left">
            ${['Concept and mood board', 'Two revision rounds', 'Sourcing and install', 'Styled handover']
              .map((item) => `<p style="margin:0;padding:9px 0;border-top:1px solid ${t.line};font-size:12.5px;color:${t.muted}">${item}</p>`)
              .join('')}
          </div>
          <div style="margin-top:18px">${btn(t, 'Enquire about a room')}</div>
        </div>`,
        { pad: '26px 20px' }
      )
    ),
    variant('neon', 'pricing-toggle', 'Toggle plans', 'Billing switch over glass cards', (t) =>
      section(
        t,
        `<div style="text-align:center">
          <h2 style="margin:0;font-family:${t.head};font-size:24px;letter-spacing:-0.03em;color:${t.ink}">Pricing that scales quietly</h2>
          <div style="display:inline-flex;gap:4px;margin-top:14px;padding:4px;border:1px solid ${t.line};border-radius:999px;background:${t.surface}">
            <span style="padding:6px 14px;border-radius:999px;background:${t.soft};font-size:11px;font-weight:700;color:${t.accent}">Monthly</span>
            <span style="padding:6px 14px;border-radius:999px;font-size:11px;font-weight:600;color:${t.muted}">Yearly −20%</span>
          </div>
         </div>
         <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:10px;margin-top:18px">
           ${[
             ['Hobby', '$0'],
             ['Pro', '$24'],
           ]
             .map(
               ([name, price], index) => `<div style="padding:18px;border:1px solid ${index ? 'rgba(163,245,78,0.35)' : t.line};border-radius:${t.radius};background:${t.surface}">
                 <p style="margin:0;font-size:11px;font-weight:700;letter-spacing:0.14em;text-transform:uppercase;color:${t.muted}">${name}</p>
                 <p style="margin:10px 0 14px;font-size:27px;font-weight:800;letter-spacing:-0.03em;color:${t.ink}">${price}<span style="font-size:11px;font-weight:600;color:${t.muted}">/mo</span></p>
                 ${btn(t, 'Choose plan', { ghost: !index, block: true })}
               </div>`
             )
             .join('')}
         </div>`,
        { pad: '30px 22px' }
      )
    ),
  ],

  faq: [
    variant('aurora', 'faq-list', 'Accordion list', 'Questions with quiet plus marks', (t) =>
      section(
        t,
        `${heading(t, 'Questions, answered', '22px')}
         <div style="margin-top:14px">
           ${['Can I use my own domain?', 'Do you offer refunds?', 'How do I cancel?']
             .map(
               (question) => `<div style="display:flex;align-items:center;justify-content:space-between;gap:12px;padding:14px 0;border-top:1px solid ${t.line}">
                 <span style="font-size:13px;font-weight:600;color:${t.ink}">${question}</span>
                 <span style="font-size:16px;color:${t.muted}">+</span>
               </div>`
             )
             .join('')}
         </div>`,
        { pad: '28px 22px', bg: t.surface }
      )
    ),
    variant('maison', 'faq-columns', 'Two columns', 'Q and A in editorial columns', (t) =>
      section(
        t,
        `${heading(t, 'Before you order', '26px')}
         <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:18px;margin-top:18px">
           ${[
             ['How long does delivery take?', 'Pieces are made to order and ship within five working days.'],
             ['Can I request a custom size?', 'Yes — send your measurements and we will quote the change.'],
           ]
             .map(
               ([question, answer]) => `<div style="padding-top:12px;border-top:1px solid ${t.line}">
                 <p style="margin:0;font-family:${t.head};font-size:16px;color:${t.ink}">${question}</p>
                 <p style="margin:6px 0 0;font-size:12px;line-height:1.8;color:${t.muted}">${answer}</p>
               </div>`
             )
             .join('')}
         </div>`,
        { pad: '30px 22px' }
      )
    ),
    variant('noir', 'faq-numbered', 'Numbered answers', 'Dark rows with gold numerals', (t) =>
      section(
        t,
        `${eyebrow(t, 'Details')}${heading(t, 'Good to know', '24px')}
         <div style="margin-top:16px">
           ${[
             ['Where is it made?', 'In our studio, by hand, in runs of twenty.'],
             ['Is there a warranty?', 'Every piece carries a ten-year repair promise.'],
           ]
             .map(
               ([question, answer], index) => `<div style="display:flex;gap:14px;padding:16px 0;border-top:1px solid ${t.line}">
                 <span style="font-family:${t.head};font-size:16px;color:${t.accent}">0${index + 1}</span>
                 <div><p style="margin:0;font-size:13px;font-weight:700;color:${t.ink}">${question}</p><p style="margin:5px 0 0;font-size:12px;line-height:1.75;color:${t.muted}">${answer}</p></div>
               </div>`
             )
             .join('')}
         </div>`,
        { pad: '30px 22px' }
      )
    ),
    variant('slate', 'faq-card', 'Single card', 'One tidy card of answers', (t) =>
      section(
        t,
        card(
          t,
          `${heading(t, 'Frequently asked', '19px')}
           <div style="margin-top:10px">
             ${['How do seats work?', 'Is my data portable?', 'Can I self-host?']
               .map(
                 (question) => `<div style="display:flex;justify-content:space-between;gap:10px;padding:11px 0;border-top:1px solid ${t.line}">
                   <span style="font-size:12.5px;color:${t.ink}">${question}</span>
                   <span style="font-size:11px;color:${t.accent};font-weight:700">Answer</span>
                 </div>`
               )
               .join('')}
           </div>`
        ),
        { pad: '24px 22px' }
      )
    ),
    variant('neon', 'faq-glass', 'Glass rows', 'Frosted rows with lime markers', (t) =>
      section(
        t,
        `<p style="margin:0 0 12px;font-size:10px;font-weight:800;letter-spacing:0.2em;text-transform:uppercase;color:${t.accent}">FAQ</p>
         <div style="display:grid;gap:8px">
           ${['What is included in the free tier?', 'How does billing work?', 'Can I invite my team?']
             .map(
               (question) => `<div style="display:flex;align-items:center;justify-content:space-between;gap:12px;padding:14px 16px;border:1px solid ${t.line};border-radius:${t.radius};background:${t.surface}">
                 <span style="font-size:12.5px;color:${t.ink}">${question}</span>
                 <span style="font-size:11px;font-weight:800;color:${t.accent}">＋</span>
               </div>`
             )
             .join('')}
         </div>`,
        { pad: '28px 22px' }
      )
    ),
  ],

  quote: [
    variant('maison', 'quote-serif', 'Serif statement', 'Large serif line with a signature', (t) =>
      section(
        t,
        `<div style="max-width:440px">
          <p style="margin:0;font-family:${t.head};font-size:25px;line-height:1.4;color:${t.ink}">“We wanted fewer things, made better. That became the whole brief.”</p>
          <p style="margin:16px 0 0;font-size:11px;font-weight:700;letter-spacing:0.16em;text-transform:uppercase;color:${t.muted}">Claire B. · Founder</p>
        </div>`,
        { pad: '34px 22px' }
      )
    ),
    variant('aurora', 'quote-panel', 'Gradient panel', 'Quote inside a soft gradient card', (t) =>
      section(
        t,
        `<div style="padding:24px;border-radius:${t.radius};background:${t.grad}">
          <p style="margin:0;font-size:16px;line-height:1.7;font-weight:600;color:${t.ink}">“The best tools disappear. This one finally does.”</p>
          <div style="display:flex;align-items:center;gap:10px;margin-top:14px">${avatar(t, 'RK')}<span style="font-size:11.5px;color:${t.muted}">Ravi K. · Head of product</span></div>
        </div>`,
        { pad: '24px 22px' }
      )
    ),
    variant('noir', 'quote-dark', 'Dark statement', 'Gold quote marks on charcoal', (t) =>
      section(
        t,
        `<p style="margin:0;font-family:${t.head};font-size:40px;line-height:0.6;color:${t.accent}">“</p>
         <p style="margin:14px 0 0;font-family:${t.head};font-size:21px;line-height:1.55;color:${t.ink}">Quality is remembered long after the price is forgotten.</p>
         <p style="margin:16px 0 0;font-size:10px;letter-spacing:0.24em;text-transform:uppercase;color:${t.muted}">The house principle</p>`,
        { pad: '34px 22px' }
      )
    ),
    variant('slate', 'quote-bordered', 'Bordered note', 'Left-ruled quote with attribution', (t) =>
      section(
        t,
        `<div style="padding-left:18px;border-left:3px solid ${t.accent}">
          <p style="margin:0;font-size:15px;line-height:1.75;color:${t.ink}">“We replaced three tools with one and nobody asked for them back.”</p>
          <p style="margin:12px 0 0;font-size:11.5px;color:${t.muted}">— Dana L., operations lead</p>
        </div>`,
        { pad: '28px 22px', bg: t.surface }
      )
    ),
    variant('neon', 'quote-glow', 'Centred glow', 'Bright quote on midnight', (t) =>
      section(
        t,
        `<div style="text-align:center">
          <p style="margin:0;font-size:19px;line-height:1.6;font-weight:600;color:${t.ink}">“Six months in and our deploy time is down 80%.”</p>
          <p style="margin:12px 0 0;font-size:10px;letter-spacing:0.2em;text-transform:uppercase;color:${t.accent}">Marcus · Platform lead</p>
        </div>`,
        { pad: '34px 22px', bg: t.grad }
      )
    ),
  ],

  team: [
    variant('aurora', 'team-cards', 'Trio cards', 'Three people with roles', (t) =>
      section(
        t,
        `${heading(t, 'The people behind it', '22px')}
         <div style="margin-top:16px;display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:12px">
           ${[
             ['Ava Mensah', 'Design'],
             ['Jon Tan', 'Engineering'],
             ['Lena Koch', 'Support'],
           ]
             .map(
               ([name, role]) => `<div style="padding:18px;border:1px solid ${t.line};border-radius:${t.radius};background:${t.surface};text-align:center">
                 ${avatar(t, name.split(' ').map((part) => part[0]).join(''), 'width:46px;height:46px;margin:0 auto;font-size:13px')}
                 <p style="margin:12px 0 0;font-size:13px;font-weight:700;color:${t.ink}">${name}</p>
                 <p style="margin:2px 0 0;font-size:11px;color:${t.muted}">${role}</p>
               </div>`
             )
             .join('')}
         </div>`,
        { pad: '30px 22px' }
      )
    ),
    variant('slate', 'team-rows', 'Rows', 'Quiet rows with roles and notes', (t) =>
      section(
        t,
        `${eyebrow(t, 'Team')}
         <div>
           ${[
             ['Ava Mensah', 'Design lead', 'Keeps the details honest.'],
             ['Jon Tan', 'Engineer', 'Ships small and often.'],
             ['Lena Koch', 'Customer care', 'Answers every email.'],
           ]
             .map(
               ([name, role, note]) => `<div style="display:flex;align-items:center;gap:12px;padding:14px 0;border-top:1px solid ${t.line}">
                 ${avatar(t, name.split(' ').map((part) => part[0]).join(''))}
                 <div style="flex:1;min-width:0"><p style="margin:0;font-size:13px;font-weight:700;color:${t.ink}">${name}</p><p style="margin:2px 0 0;font-size:11.5px;color:${t.muted}">${role} · ${note}</p></div>
               </div>`
             )
             .join('')}
         </div>`,
        { pad: '28px 22px', bg: t.surface }
      )
    ),
    variant('noir', 'team-portraits', 'Portraits', 'Photographs with serif names', (t) =>
      section(
        t,
        `${heading(t, 'Made by these hands', '24px')}
         <div style="margin-top:16px;display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:10px">
           ${[
             ['Ava Mensah', 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=600&q=70'],
             ['Jon Tan', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=600&q=70'],
           ]
             .map(
               ([name, url]) => `<div>
                 ${photo(url, `height:150px;border-radius:${t.radius};filter:grayscale(1)`)}
                 <p style="margin:10px 0 0;font-family:${t.head};font-size:15px;color:${t.ink}">${name}</p>
               </div>`
             )
             .join('')}
         </div>`,
        { pad: '30px 22px' }
      )
    ),
    variant('maison', 'team-names', 'Serif names', 'Names under a fine rule', (t) =>
      section(
        t,
        `<p style="margin:0;font-size:10px;font-weight:800;letter-spacing:0.3em;text-transform:uppercase;color:${t.muted}">The studio</p>
         <div style="margin-top:14px">
           ${['Ava Mensah', 'Jon Tan', 'Lena Koch', 'Priya Raman']
             .map(
               (name, index) => `<div style="display:flex;justify-content:space-between;gap:10px;padding:11px 0;border-top:1px solid ${t.line}">
                 <span style="font-family:${t.head};font-size:16px;color:${t.ink}">${name}</span>
                 <span style="font-size:10px;letter-spacing:0.16em;text-transform:uppercase;color:${t.muted}">${['Design', 'Build', 'Care', 'Studio'][index]}</span>
               </div>`
             )
             .join('')}
         </div>`,
        { pad: '30px 22px' }
      )
    ),
    variant('neon', 'team-pills', 'Pills', 'Compact chips with initials', (t) =>
      section(
        t,
        `<p style="margin:0 0 12px;font-size:10px;font-weight:800;letter-spacing:0.2em;text-transform:uppercase;color:${t.accent}">Core team</p>
         <div style="display:flex;flex-wrap:wrap;gap:8px">
           ${['Ava M.', 'Jon T.', 'Lena K.', 'Priya R.']
             .map(
               (name) => `<span style="display:inline-flex;align-items:center;gap:8px;padding:7px 12px 7px 7px;border:1px solid ${t.line};border-radius:999px;background:${t.surface};font-size:11.5px;color:${t.ink}">${avatar(t, name.split(' ').map((part) => part[0]).join(''), 'width:24px;height:24px;font-size:9px')}${name}</span>`
             )
             .join('')}
         </div>`,
        { pad: '28px 22px' }
      )
    ),
  ],

  logos: [
    variant('aurora', 'logos-row', 'Wordmark row', 'Five quiet wordmarks', (t) =>
      section(
        t,
        `<p style="margin:0 0 14px;text-align:center;font-size:10.5px;font-weight:700;letter-spacing:0.16em;text-transform:uppercase;color:${t.muted}">Trusted by teams at</p>
         <div style="display:flex;flex-wrap:wrap;gap:22px;justify-content:center;align-items:center">
           ${['Northwind', 'Lumen', 'Orbit', 'Field', 'Harbor']
             .map((name) => `<span style="font-size:14px;font-weight:800;letter-spacing:-0.02em;color:${t.ink};opacity:0.65">${name}</span>`)
             .join('')}
         </div>`,
        { pad: '26px 22px' }
      )
    ),
    variant('slate', 'logos-strip', 'Quiet strip', 'Grey wordmarks in a bordered strip', (t) =>
      section(
        t,
        `<div style="display:flex;flex-wrap:wrap;justify-content:space-between;gap:16px;padding:16px 18px;border-top:1px solid ${t.line};border-bottom:1px solid ${t.line}">
          ${['Northwind', 'Lumen', 'Orbit', 'Field']
            .map((name) => `<span style="font-size:12.5px;font-weight:700;letter-spacing:0.06em;text-transform:uppercase;color:${t.muted}">${name}</span>`)
            .join('')}
        </div>`,
        { pad: '24px 22px', bg: t.surface }
      )
    ),
    variant('noir', 'logos-gold', 'Gold row', 'Warm wordmarks on charcoal', (t) =>
      section(
        t,
        `<div style="display:flex;flex-wrap:wrap;gap:20px;justify-content:center;align-items:center">
          ${['Northwind', 'Lumen', 'Orbit']
            .map((name) => `<span style="font-family:${t.head};font-size:16px;letter-spacing:0.1em;text-transform:uppercase;color:${t.accent}">${name}</span>`)
            .join('')}
        </div>`,
        { pad: '26px 22px' }
      )
    ),
    variant('maison', 'logos-grid', 'Bordered grid', 'Four framed wordmarks', (t) =>
      section(
        t,
        `<div style="display:grid;grid-template-columns:repeat(2,1fr);gap:0;border:1px solid ${t.line};background:${t.surface}">
          ${['Northwind', 'Lumen', 'Orbit', 'Harbor']
            .map(
              (name) => `<div style="padding:18px;text-align:center;border-bottom:1px solid ${t.line}"><span style="font-family:${t.head};font-size:14px;letter-spacing:0.14em;text-transform:uppercase;color:${t.muted}">${name}</span></div>`
            )
            .join('')}
        </div>`,
        { pad: '24px 22px' }
      )
    ),
    variant('neon', 'logos-rows', 'Two rows', 'Bright chips in two rows', (t) =>
      section(
        t,
        `<div style="display:flex;flex-wrap:wrap;gap:8px;justify-content:center">
          ${['Northwind', 'Lumen', 'Orbit', 'Field', 'Harbor', 'Kite']
            .map((name) => `<span style="padding:7px 13px;border:1px solid ${t.line};border-radius:999px;background:${t.surface};font-size:11px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:${t.muted}">${name}</span>`)
            .join('')}
        </div>`,
        { pad: '26px 22px' }
      )
    ),
  ],
};
