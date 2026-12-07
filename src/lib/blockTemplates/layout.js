import { variant, section, eyebrow, heading, body, btn, card, row, tag } from './themes';

const panel = (t, label, note, extra = '') =>
  card(t, `<p style="margin:0 0 6px;font-size:13px;font-weight:700;color:${t.ink}">${label}</p><p style="margin:0;font-size:12px;line-height:1.65;color:${t.muted}">${note}</p>`, extra);

export default {
  section: [
    variant('aurora', 'container-soft', 'Soft panel', 'Rounded panel on a lavender wash', (t) =>
      section(
        t,
        card(t, `<p style="margin:0;font-size:12.5px;line-height:1.65;color:${t.muted}">Drop content into this panel.</p>`, 'padding:24px'),
        { pad: '22px' }
      )
    ),
    variant('noir', 'container-frame', 'Gallery frame', 'Hairline gold frame on charcoal', (t) =>
      section(
        t,
        `<div style="padding:26px;border:1px solid ${t.line};border-radius:${t.radius}"><p style="margin:0;font-size:12.5px;line-height:1.65;color:${t.muted}">Drop content into this frame.</p></div>`,
        { pad: '22px' }
      )
    ),
    variant('maison', 'container-atelier', 'Atelier card', 'Cream card with a serif label', (t) =>
      section(
        t,
        card(t, `${eyebrow(t, 'Atelier')}<p style="margin:0;font-size:13px;line-height:1.7;color:${t.muted}">Drop content into this card.</p>`, 'padding:26px'),
        { pad: '22px' }
      )
    ),
    variant('slate', 'container-column', 'Narrow column', 'Centred reading column with guides', (t) =>
      section(
        t,
        `<div style="max-width:520px;margin:0 auto;padding:24px;border:1px dashed ${t.line};border-radius:${t.radius};background:${t.surface}"><p style="margin:0;font-size:12.5px;line-height:1.65;color:${t.muted}">Drop content into this column.</p></div>`,
        { pad: '22px' }
      )
    ),
    variant('neon', 'container-glass', 'Glass wrapper', 'Glowing glass on midnight', (t) =>
      section(
        t,
        `<div style="padding:26px;border:1px solid rgba(163,245,78,0.28);border-radius:${t.radius};background:linear-gradient(160deg,rgba(163,245,78,0.10),rgba(14,21,38,0.92));box-shadow:0 30px 60px -42px rgba(163,245,78,0.5)"><p style="margin:0;font-size:12.5px;line-height:1.65;color:${t.muted}">Drop content into this wrapper.</p></div>`,
        { pad: '22px' }
      )
    ),
  ],

  columns: [
    variant('aurora', 'columns-cards', 'Twin cards', 'Two equal cards with headings', (t) =>
      section(
        t,
        row(
          panel(t, 'Left column', 'A short line about this side.', 'flex:1 1 180px') +
            panel(t, 'Right column', 'A short line about that side.', 'flex:1 1 180px')
        ),
        { pad: '22px' }
      )
    ),
    variant('slate', 'columns-media', 'Media + copy', 'Wide visual beside a copy block', (t) =>
      section(
        t,
        `<div style="display:flex;flex-wrap:wrap;gap:14px;align-items:stretch">
          <div style="flex:3 1 240px;min-height:150px;border-radius:${t.radius};background:${t.grad}"></div>
          <div style="flex:2 1 160px;padding:18px;border:1px solid ${t.line};border-radius:${t.radius};background:${t.surface}">${heading(t, 'Wide plus narrow', '16px')}${body(t, 'A media panel beside a copy block.', 'font-size:12px')}</div>
        </div>`,
        { pad: '22px' }
      )
    ),
    variant('maison', 'columns-ruled', 'Ruled pair', 'Serif columns with a top rule', (t) =>
      section(
        t,
        row(
          ['First', 'Second']
            .map(
              (label) => `<div style="flex:1 1 180px;padding-top:14px;border-top:2px solid ${t.ink}">
                <p style="margin:0 0 6px;font-family:${t.head};font-size:17px;color:${t.ink}">${label}</p>
                <p style="margin:0;font-size:12.5px;line-height:1.75;color:${t.muted}">A line of supporting copy for this column.</p>
              </div>`
            )
            .join(''),
          '18px'
        ),
        { pad: '26px 22px' }
      )
    ),
    variant('noir', 'columns-numbered', 'Numbered pair', 'Charcoal cards with gold numerals', (t) =>
      section(
        t,
        row(
          ['01', '02']
            .map(
              (n, index) => `<div style="flex:1 1 180px;padding:20px;border:1px solid ${t.line};border-radius:${t.radius};background:${t.surface}">
                <p style="margin:0 0 10px;font-size:10px;letter-spacing:0.26em;color:${t.accent}">${n}</p>
                <p style="margin:0;font-family:${t.head};font-size:18px;color:${t.ink}">${index ? 'Second note' : 'First note'}</p>
                <p style="margin:8px 0 0;font-size:12px;line-height:1.7;color:${t.muted}">Supporting copy sits here.</p>
              </div>`
            )
            .join('')
        ),
        { pad: '26px 22px' }
      )
    ),
    variant('neon', 'columns-glass', 'Glass split', 'Two glass panels with tags', (t) =>
      section(
        t,
        row(
          ['Design', 'Build']
            .map(
              (label) => `<div style="flex:1 1 180px;padding:18px;border:1px solid ${t.line};border-radius:${t.radius};background:${t.surface}">
                ${tag(t, label)}
                <p style="margin:12px 0 0;font-size:12.5px;line-height:1.7;color:${t.muted}">A short line for this panel.</p>
              </div>`
            )
            .join('')
        ),
        { pad: '24px 22px' }
      )
    ),
  ],

  columns3: [
    variant('aurora', 'columns3-cards', 'Trio of cards', 'Three soft cards with numerals', (t) =>
      section(
        t,
        row(
          ['01', '02', '03']
            .map(
              (n) => `<div style="flex:1 1 130px;padding:18px;border:1px solid ${t.line};border-radius:${t.radius};background:${t.surface}">
                <span style="display:grid;place-items:center;width:30px;height:30px;border-radius:10px;background:${t.soft};color:${t.accent};font-size:11px;font-weight:800">${n}</span>
                <p style="margin:12px 0 0;font-size:13px;font-weight:700;color:${t.ink}">Column</p>
                <p style="margin:4px 0 0;font-size:11.5px;line-height:1.6;color:${t.muted}">One short line.</p>
              </div>`
            )
            .join('')
        ),
        { pad: '22px' }
      )
    ),
    variant('slate', 'columns3-dots', 'Quiet trio', 'Hairline cards, teal dots', (t) =>
      section(
        t,
        row(
          ['Plan', 'Design', 'Ship']
            .map(
              (label) => `<div style="flex:1 1 130px;padding:16px;border-top:2px solid ${t.accent};background:${t.surface}">
                <p style="margin:0 0 8px;font-size:11px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;color:${t.accent}">${label}</p>
                <p style="margin:0;font-size:12.5px;line-height:1.7;color:${t.muted}">A clear line of copy for this column.</p>
              </div>`
            )
            .join('')
        ),
        { pad: '22px' }
      )
    ),
    variant('noir', 'columns3-gold', 'Gold numerals', 'Dark cards with editorial type', (t) =>
      section(
        t,
        row(
          ['I', 'II', 'III']
            .map(
              (n) => `<div style="flex:1 1 130px;padding:20px;border:1px solid ${t.line};border-radius:${t.radius};background:${t.surface}">
                <p style="margin:0 0 12px;font-family:${t.head};font-size:20px;color:${t.accent}">${n}</p>
                <p style="margin:0;font-size:12.5px;line-height:1.7;color:${t.muted}">A short editorial line.</p>
              </div>`
            )
            .join('')
        ),
        { pad: '26px 22px' }
      )
    ),
    variant('maison', 'columns3-ruled', 'Ruled trio', 'Cream columns under a fine rule', (t) =>
      section(
        t,
        `<div style="display:flex;flex-wrap:wrap;gap:16px">
          ${['Craft', 'Care', 'Detail']
            .map(
              (label) => `<div style="flex:1 1 130px;padding-top:12px;border-top:1px solid ${t.line}">
                <p style="margin:0 0 6px;font-family:${t.head};font-size:16px;color:${t.ink}">${label}</p>
                <p style="margin:0;font-size:12px;line-height:1.75;color:${t.muted}">A short line of copy.</p>
              </div>`
            )
            .join('')}
        </div>`,
        { pad: '26px 22px' }
      )
    ),
    variant('neon', 'columns3-glass', 'Glass trio', 'Frosted panels with lime tags', (t) =>
      section(
        t,
        row(
          ['One', 'Two', 'Three']
            .map(
              (label) => `<div style="flex:1 1 130px;padding:16px;border:1px solid ${t.line};border-radius:${t.radius};background:${t.surface}">
                ${tag(t, label)}
                <p style="margin:12px 0 0;font-size:12px;line-height:1.7;color:${t.muted}">A short line for this panel.</p>
              </div>`
            )
            .join('')
        ),
        { pad: '24px 22px' }
      )
    ),
  ],

  divider: [
    variant('aurora', 'divider-hairline', 'Hairline', 'A quiet one-pixel rule', (t) =>
      `<div style="padding:16px 22px;background:${t.bg};font-family:${t.font}"><div style="height:1px;background:${t.line}"></div></div>`
    ),
    variant('slate', 'divider-fade', 'Faded line', 'A line that dissolves at both ends', (t) =>
      `<div style="padding:16px 22px;background:${t.bg};font-family:${t.font}"><div style="height:2px;border-radius:999px;background:linear-gradient(90deg,transparent,${t.accent},transparent)"></div></div>`
    ),
    variant('maison', 'divider-labelled', 'Labelled rule', 'Rule broken by a small label', (t) =>
      `<div style="display:flex;align-items:center;gap:12px;padding:16px 22px;background:${t.bg};font-family:${t.font}">
        <span style="flex:1;height:1px;background:${t.line}"></span>
        <span style="font-family:${t.head};font-size:12px;letter-spacing:0.18em;text-transform:uppercase;color:${t.muted}">Section</span>
        <span style="flex:1;height:1px;background:${t.line}"></span>
      </div>`
    ),
    variant('noir', 'divider-gold', 'Gold rule', 'Warm rule with a centred diamond', (t) =>
      `<div style="padding:18px 22px;background:${t.bg};font-family:${t.font}"><div style="display:flex;align-items:center;gap:10px">
        <span style="flex:1;height:2px;background:${t.accent}"></span>
        <span style="width:7px;height:7px;background:${t.accent};transform:rotate(45deg)"></span>
        <span style="flex:1;height:2px;background:${t.accent}"></span>
      </div></div>`
    ),
    variant('neon', 'divider-glow', 'Glow line', 'A lime rule with a soft glow', (t) =>
      `<div style="padding:16px 22px;background:${t.bg};font-family:${t.font}"><div style="height:2px;border-radius:999px;background:${t.accent};box-shadow:0 0 16px ${t.accent}"></div></div>`
    ),
  ],

  spacer: [
    variant('aurora', 'spacer-tight', 'Tight', 'A short breath, 20px', (t) => `<div style="height:20px;background:${t.bg}"></div>`),
    variant('slate', 'spacer-room', 'Room to breathe', '44px of quiet space', (t) => `<div style="height:44px;background:${t.bg}"></div>`),
    variant('maison', 'spacer-generous', 'Generous', '72px of editorial air', (t) => `<div style="height:72px;background:${t.bg}"></div>`),
    variant('noir', 'spacer-band', 'Dark band', 'A 56px charcoal pause', (t) =>
      `<div style="height:56px;background:${t.surface};border-top:1px solid ${t.line};border-bottom:1px solid ${t.line}"></div>`
    ),
    variant('neon', 'spacer-fade', 'Fading gap', '36px dissolving into the page', (t) =>
      `<div style="height:36px;background:linear-gradient(180deg,rgba(163,245,78,0.18),transparent)"></div>`
    ),
  ],

  heading: [
    variant('aurora', 'heading-display', 'Display', 'Kicker above a large heading', (t) =>
      section(t, `${eyebrow(t, 'Overview')}${heading(t, 'A heading that carries the page', '30px')}`, { pad: '30px 22px' })
    ),
    variant('maison', 'heading-serif', 'Serif editorial', 'Large serif with a fine rule', (t) =>
      section(
        t,
        `${heading(t, 'Made slowly, made well', '34px')}<div style="margin-top:14px;width:52px;height:2px;background:${t.accent}"></div>`,
        { pad: '32px 22px' }
      )
    ),
    variant('noir', 'heading-luxe', 'Luxe caps', 'Wide-tracked caps in gold', (t) =>
      section(
        t,
        `${heading(t, 'The Signature Collection', '22px', `text-transform:uppercase;letter-spacing:0.14em;color:${t.accent}`)}<div style="margin-top:12px;width:40px;height:1px;background:${t.line}"></div>`,
        { pad: '34px 22px' }
      )
    ),
    variant('slate', 'heading-pair', 'Heading + subline', 'Crisp heading with a muted line', (t) =>
      section(t, `${heading(t, 'Everything in one place', '27px')}${body(t, 'One sentence that tells people what happens next.')}`, {
        pad: '30px 22px',
      })
    ),
    variant('neon', 'heading-gradient', 'Gradient type', 'Bright gradient headline', (t) =>
      section(
        t,
        `<h2 style="margin:0;font-family:${t.head};font-size:30px;line-height:1.14;letter-spacing:-0.02em;background:linear-gradient(100deg,${t.ink},${t.accent});-webkit-background-clip:text;background-clip:text;color:transparent">Build faster than yesterday</h2>`,
        { pad: '32px 22px' }
      )
    ),
  ],

  paragraph: [
    variant('aurora', 'paragraph-lead', 'Lead paragraph', 'Larger copy with generous leading', (t) =>
      section(
        t,
        `<p style="margin:0;font-size:15px;line-height:1.75;color:${t.ink}">Say what you do in plain words, then give people one reason to keep reading. Short sentences work best here.</p>`,
        { pad: '26px 22px' }
      )
    ),
    variant('maison', 'paragraph-dropcap', 'Drop cap', 'Serif copy with an oversized initial', (t) =>
      section(
        t,
        `<p style="margin:0;font-family:${t.head};font-size:15px;line-height:1.8;color:${t.ink}"><span style="float:left;margin:6px 8px 0 0;font-size:46px;line-height:0.78;color:${t.accent}">W</span>e started with one small idea and a great deal of care. Every detail is chosen, never rushed.</p>`,
        { pad: '26px 22px' }
      )
    ),
    variant('slate', 'paragraph-columns', 'Two columns', 'Text split into two readable columns', (t) =>
      section(
        t,
        `<p style="margin:0;font-size:13px;line-height:1.8;color:${t.muted};column-count:2;column-gap:20px">This paragraph flows into two columns on wider screens and collapses to one on phones. Use it for longer notes, specifications or story text that would otherwise feel heavy.</p>`,
        { pad: '26px 22px' }
      )
    ),
    variant('noir', 'paragraph-rule', 'Ruled note', 'Muted copy under a gold rule', (t) =>
      section(
        t,
        `<div style="border-left:2px solid ${t.accent};padding-left:16px"><p style="margin:0;font-size:13px;line-height:1.85;color:${t.muted}">A quiet paragraph for a note, a promise or the details that matter. Keep it to two or three lines.</p></div>`,
        { pad: '26px 22px' }
      )
    ),
    variant('neon', 'paragraph-tagged', 'Tagged copy', 'Small copy with a lime label', (t) =>
      section(
        t,
        `${tag(t, 'Note')}<p style="margin:12px 0 0;font-size:12.5px;line-height:1.8;color:${t.muted}">A compact paragraph that sits beside a product shot or a feature list.</p>`,
        { pad: '24px 22px' }
      )
    ),
  ],

  button: [
    variant('aurora', 'button-solid', 'Solid pill', 'Filled pill with a soft shadow', (t) =>
      section(t, btn(t, 'Get started'), { pad: '22px', extra: 'text-align:center' })
    ),
    variant('slate', 'button-outline', 'Outline pill', 'Quiet outlined button', (t) =>
      section(t, btn(t, 'See how it works', { ghost: true }), { pad: '22px', extra: 'text-align:center' })
    ),
    variant('noir', 'button-gold', 'Gold button', 'Sharp gold button on charcoal', (t) =>
      section(t, btn(t, 'Reserve your place'), { pad: '24px', extra: 'text-align:center' })
    ),
    variant('maison', 'button-link', 'Underlined link', 'An editorial text link', (t) =>
      section(
        t,
        `<a href="#" style="display:inline-block;padding-bottom:3px;border-bottom:1px solid ${t.accent};color:${t.accent};font-size:13px;font-weight:700;letter-spacing:0.02em;text-decoration:none">Explore the collection</a>`,
        { pad: '24px', extra: 'text-align:center' }
      )
    ),
    variant('neon', 'button-wide', 'Wide action', 'Full-width lime action', (t) =>
      section(t, btn(t, 'Start building', { block: true }), { pad: '24px' })
    ),
  ],
};
