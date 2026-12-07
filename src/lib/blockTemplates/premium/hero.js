import { section, body, btn } from '../themes';
import { make, lab, hair, img } from './systems';

/** Hero blocks and the closing call to action. */
export default {
  hero: make('hero', 'hero', (s) => {
    const centred = s.align === 'center';
    return section(
      s,
      `<div style="max-width:560px;${centred ? 'margin:0 auto;text-align:center' : ''}">
        ${lab(s, 'Northbound Studio')}
        <h1 style="margin:12px 0 0;font-family:${s.head};font-size:36px;line-height:1.05;letter-spacing:-0.035em;color:${s.ink}">Objects made<br />to be kept</h1>
        ${body(
          s,
          'Small-batch pieces for the home, made by hand and shipped within the week.',
          `font-size:13.5px;max-width:400px;${centred ? 'margin-left:auto;margin-right:auto' : ''}`
        )}
        <div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:22px;justify-content:${centred ? 'center' : 'flex-start'}">
          ${btn(s, 'Shop the collection')}${btn(s, 'Our story', { ghost: true })}
        </div>
        ${hair(s, 'margin-top:26px')}
        <div style="display:flex;flex-wrap:wrap;gap:14px;margin-top:18px;justify-content:${centred ? 'center' : 'flex-start'}">
          ${['Free shipping', '30-day returns', 'Made by hand']
            .map(
              (item) =>
                `<span style="font-size:10.5px;font-weight:700;letter-spacing:${s.eyebrow};text-transform:uppercase;color:${s.muted}">${item}</span>`
            )
            .join('')}
        </div>
      </div>`,
      { pad: '46px 22px 38px', bg: s.grad }
    );
  }),

  'hero-split': make('hero-split', 'split hero', (s) =>
    section(
      s,
      `<div style="display:flex;flex-wrap:wrap;gap:22px;align-items:center">
        <div style="flex:1 1 240px">
          ${lab(s, 'For the studio')}
          <h1 style="margin:12px 0 0;font-family:${s.head};font-size:32px;line-height:1.08;letter-spacing:-0.03em;color:${s.ink}">A workspace that keeps up with you</h1>
          ${body(s, 'Desks, light and quiet rooms for people who make things.', 'font-size:13px;max-width:320px')}
          <div style="margin-top:20px">${btn(s, 'Book a tour')}</div>
        </div>
        <div style="flex:1 1 240px;min-height:250px;border:1px solid ${s.line};border-radius:${s.radius};box-shadow:${s.shadow};background-image:url('${img('photo-1497366754035-f200968a6e72', 900)}');background-size:cover;background-position:center"></div>
      </div>`,
      { pad: '40px 22px', bg: s.grad }
    )
  ),

  cta: make('cta', 'closing call', (s) => {
    const centred = s.align === 'center';
    return section(
      s,
      `<div style="max-width:460px;${centred ? 'margin:0 auto;text-align:center' : ''}">
        ${lab(s, 'Ready when you are')}
        <h2 style="margin:10px 0 0;font-family:${s.head};font-size:26px;line-height:1.14;letter-spacing:-0.03em;color:${s.ink}">Make something worth keeping</h2>
        ${body(s, 'Tell us what you have in mind — we reply within one working day.', 'font-size:13px;max-width:360px')}
        <div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:20px;justify-content:${centred ? 'center' : 'flex-start'}">
          ${btn(s, 'Start a project')}${btn(s, 'See pricing', { ghost: true })}
        </div>
      </div>`,
      { pad: '40px 22px', bg: s.grad }
    );
  }),
};
