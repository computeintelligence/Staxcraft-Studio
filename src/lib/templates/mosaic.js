import { baseCss, DISPLAY, img } from './shared';

const NIGHT = '#0D0D11';
const PAPER = '#F7F6F1';
const LIME = '#D8FF4F';
const VIOLET = '#7C5CFF';
const MUTED = 'rgba(247,246,241,0.6)';
const BORDER = 'rgba(247,246,241,0.12)';

const services = [
  { name: 'Brand strategy', note: 'Positioning, naming, voice' },
  { name: 'Identity systems', note: 'Marks, type, motion' },
  { name: 'Digital product', note: 'Websites, apps, design systems' },
  { name: 'Campaigns', note: 'Art direction, launch films' },
]
  .map(
    (service, index) => `
    <div style="display:flex;align-items:baseline;gap:14px;padding:15px 0;border-top:1px solid ${BORDER}">
      <span style="font-family:${DISPLAY};font-size:10px;font-weight:700;color:${LIME}">0${index + 1}</span>
      <div style="flex:1 1 auto;min-width:0">
        <p style="margin:0;font-family:${DISPLAY};font-size:16px;font-weight:600;letter-spacing:-0.02em;color:${PAPER}">${service.name}</p>
        <p style="margin:3px 0 0;font-size:10.5px;color:${MUTED}">${service.note}</p>
      </div>
      <span style="font-size:14px;color:rgba(247,246,241,0.3)">↗</span>
    </div>`
  )
  .join('');

const mosaic = {
  id: 'mosaic',
  name: 'Mosaic',
  tagline: 'Creative agency',
  category: 'Agency',
  accent: LIME,
  accentSoft: '#23280F',
  dark: true,
  preview: 'linear-gradient(135deg,#0D0D11 0%,#241C3F 55%,#7C5CFF 120%,#D8FF4F 170%)',
  html: `
<header style="display:flex;align-items:center;justify-content:space-between;gap:12px;padding:16px 20px;background:${NIGHT};border-bottom:1px solid ${BORDER}">
  <strong style="font-family:${DISPLAY};font-size:17px;font-weight:700;letter-spacing:-0.03em;color:${PAPER}">mosaic<span style="color:${LIME}">®</span></strong>
  <nav style="display:inline-flex;gap:15px;font-size:10.5px;font-weight:600;color:${MUTED}">
    <a href="#work" style="color:inherit;text-decoration:none">Work</a>
    <a href="#services" style="color:inherit;text-decoration:none">Services</a>
    <a href="#studio" style="color:inherit;text-decoration:none">Studio</a>
  </nav>
  <a href="#start" style="padding:9px 16px;border-radius:999px;background:${LIME};color:${NIGHT};font-size:9.5px;font-weight:800;letter-spacing:0.08em;text-transform:uppercase;text-decoration:none;white-space:nowrap">Start a project</a>
</header>

<section style="padding:clamp(34px,9vw,58px) 20px clamp(26px,7vw,36px);background:${NIGHT};background-image:radial-gradient(80% 60% at 85% 0%,rgba(124,92,255,0.28),transparent 60%)">
  <span style="display:inline-flex;align-items:center;gap:6px;padding:5px 11px;border-radius:999px;border:1px solid ${BORDER};font-size:8.5px;font-weight:800;letter-spacing:0.14em;text-transform:uppercase;color:${MUTED}">Independent studio · Cape Town &amp; Berlin</span>
  <h1 style="margin:18px 0 0;font-family:${DISPLAY};font-size:clamp(30px,10vw,52px);line-height:0.98;letter-spacing:-0.05em;color:${PAPER}">We make brands<br/><span style="color:${LIME}">impossible</span> to<br/>ignore.</h1>
  <p style="margin:16px 0 0;max-width:340px;font-size:13px;line-height:1.7;color:${MUTED}">Strategy, identity and digital for companies that would rather be remembered than liked. Twelve people, no account managers.</p>
  <div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:24px">
    <a href="#start" style="padding:13px 24px;border-radius:999px;background:${PAPER};color:${NIGHT};font-size:11px;font-weight:800;text-decoration:none">Book an intro call</a>
    <a href="#work" style="padding:13px 24px;border-radius:999px;border:1px solid ${BORDER};color:${PAPER};font-size:11px;font-weight:700;text-decoration:none">See the work</a>
  </div>
  <div style="display:flex;flex-wrap:wrap;gap:20px;margin-top:32px;padding-top:18px;border-top:1px solid ${BORDER}">
    <div><p style="margin:0;font-family:${DISPLAY};font-size:19px;color:${PAPER}">38</p><p style="margin:2px 0 0;font-size:8px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;color:rgba(247,246,241,0.4)">Brands launched</p></div>
    <div><p style="margin:0;font-family:${DISPLAY};font-size:19px;color:${PAPER}">6</p><p style="margin:2px 0 0;font-size:8px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;color:rgba(247,246,241,0.4)">D&amp;AD pencils</p></div>
    <div><p style="margin:0;font-family:${DISPLAY};font-size:19px;color:${PAPER}">11</p><p style="margin:2px 0 0;font-size:8px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;color:rgba(247,246,241,0.4)">Countries</p></div>
  </div>
</section>

<section style="padding:14px 20px;background:${LIME};color:${NIGHT}">
  <div style="display:flex;flex-wrap:wrap;gap:18px;align-items:center;justify-content:center;font-family:${DISPLAY};font-size:11px;font-weight:700;letter-spacing:0.04em">
    <span>Northwind</span><span>Forma</span><span>Lumen</span><span>Halcyon</span><span>Kite</span><span>Orbit</span>
  </div>
</section>

<section id="work" style="padding:clamp(28px,7vw,40px) 20px;background:${NIGHT}">
  <div style="display:flex;align-items:baseline;justify-content:space-between;gap:10px">
    <h2 style="margin:0;font-family:${DISPLAY};font-size:clamp(20px,6vw,26px);letter-spacing:-0.04em;color:${PAPER}">Selected work</h2>
    <span style="font-size:8.5px;font-weight:800;letter-spacing:0.14em;text-transform:uppercase;color:${LIME}">2024 — 2026</span>
  </div>
  <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:12px;margin-top:18px">
    <a href="#" style="position:relative;height:260px;border-radius:18px;overflow:hidden;text-decoration:none">
      ${img('photo-1558655146-9f40138edfeb', 'Forma identity system', 900, 'position:absolute;inset:0;')}
      <span style="position:absolute;inset:0;background:linear-gradient(180deg,rgba(13,13,17,0.05) 40%,rgba(13,13,17,0.9) 100%)"></span>
      <span style="position:absolute;left:14px;right:14px;bottom:14px">
        <span style="display:block;font-family:${DISPLAY};font-size:16px;font-weight:700;color:${PAPER}">Forma</span>
        <span style="display:block;margin-top:3px;font-size:9px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;color:${LIME}">Identity · Web · 2026</span>
      </span>
    </a>
    <a href="#" style="position:relative;height:260px;border-radius:18px;overflow:hidden;text-decoration:none">
      ${img('photo-1561070791-2526d30994b5', 'Kite campaign art direction', 900, 'position:absolute;inset:0;')}
      <span style="position:absolute;inset:0;background:linear-gradient(180deg,rgba(124,92,255,0.25) 0%,rgba(13,13,17,0.9) 100%)"></span>
      <span style="position:absolute;left:14px;right:14px;bottom:14px">
        <span style="display:block;font-family:${DISPLAY};font-size:16px;font-weight:700;color:${PAPER}">Kite</span>
        <span style="display:block;margin-top:3px;font-size:9px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;color:${LIME}">Campaign · Film · 2025</span>
      </span>
    </a>
  </div>
</section>

<section id="services" style="padding:6px 20px clamp(26px,7vw,36px);background:${NIGHT}">
  <h2 style="margin:0 0 8px;font-family:${DISPLAY};font-size:clamp(19px,5.5vw,24px);letter-spacing:-0.03em;color:${PAPER}">What we do</h2>
  ${services}
</section>

<section style="display:flex;flex-wrap:wrap;gap:12px;padding:20px;background:#16161C;border-top:1px solid ${BORDER};border-bottom:1px solid ${BORDER}">
  <div style="flex:1 1 120px"><p style="margin:0;font-size:8.5px;font-weight:800;letter-spacing:0.14em;text-transform:uppercase;color:${LIME}">01 · Immerse</p><p style="margin:5px 0 0;font-size:10.5px;line-height:1.55;color:${MUTED}">Two weeks inside your market, your numbers and your customers’ language.</p></div>
  <div style="flex:1 1 120px"><p style="margin:0;font-size:8.5px;font-weight:800;letter-spacing:0.14em;text-transform:uppercase;color:${LIME}">02 · Make</p><p style="margin:5px 0 0;font-size:10.5px;line-height:1.55;color:${MUTED}">Strategy, identity and product built in the same room, by the same team.</p></div>
  <div style="flex:1 1 120px"><p style="margin:0;font-size:8.5px;font-weight:800;letter-spacing:0.14em;text-transform:uppercase;color:${LIME}">03 · Launch</p><p style="margin:5px 0 0;font-size:10.5px;line-height:1.55;color:${MUTED}">We stay for the rollout, the film, the site and the first ninety days.</p></div>
</section>

<section id="start" style="margin:0 20px 24px;padding:clamp(26px,7vw,38px) 22px;border-radius:22px;background:linear-gradient(120deg,${VIOLET},#3B1E8F 62%,#0D0D11);text-align:center">
  <h2 style="margin:0;font-family:${DISPLAY};font-size:clamp(21px,6vw,27px);letter-spacing:-0.04em;color:${PAPER}">Got something to launch?</h2>
  <p style="margin:9px auto 0;max-width:310px;font-size:12px;line-height:1.65;color:rgba(247,246,241,0.78)">Tell us what you’re building. If we’re not the right studio, we’ll say so and point you somewhere better.</p>
  <a href="#" style="display:inline-block;margin-top:18px;padding:13px 26px;border-radius:999px;background:${LIME};color:${NIGHT};font-size:11px;font-weight:800;text-decoration:none">hello@mosaic.studio</a>
</section>

<footer style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;padding:18px 20px;border-top:1px solid ${BORDER};background:${NIGHT}">
  <strong style="font-family:${DISPLAY};font-size:12px;font-weight:700;color:${PAPER}">mosaic<span style="color:${LIME}">®</span></strong>
  <span style="font-size:9px;color:rgba(247,246,241,0.35)">Cape Town · Berlin · © 2026</span>
</footer>`,
  css: baseCss(NIGHT),
};

export default mosaic;
