import { baseCss, SERIF, DISPLAY, img } from './shared';

const PAPER = '#F1ECE3';
const INK = '#1A1613';
const CLAY = '#C2703B';
const MUTED = '#6E655B';

const gallery = [
  { photo: 'photo-1490481651871-ab68de25d43d', title: 'Winter edit', meta: 'Editorial · 2026' },
  { photo: 'photo-1539109136881-3be0616acf4b', title: 'Atelier light', meta: 'Brand · Lisbon' },
  { photo: 'photo-1469334031218-e382a71b716b', title: 'Street study', meta: 'Campaign · Paris' },
  { photo: 'photo-1487222477894-8943e31ef7b2', title: 'Quiet hours', meta: 'Editorial · 2025' },
  { photo: 'photo-1515886657613-9f3515b0c78f', title: 'Golden field', meta: 'Portrait · Cape Town' },
  { photo: 'photo-1483985988355-763728e1935b', title: 'The archive', meta: 'Studio · 2024' },
]
  .map(
    (shot) => `
    <figure style="flex:1 1 130px;margin:0;min-width:0">
      <div style="height:170px;border-radius:6px;overflow:hidden;background:#E3DBCE">${img(shot.photo, shot.title, 600)}</div>
      <figcaption style="margin-top:8px">
        <p style="margin:0;font-family:${SERIF};font-size:12.5px;color:${INK}">${shot.title}</p>
        <p style="margin:2px 0 0;font-size:8.5px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;color:${MUTED}">${shot.meta}</p>
      </figcaption>
    </figure>`
  )
  .join('');

const aperture = {
  id: 'aperture',
  name: 'Aperture',
  tagline: 'Photography portfolio',
  category: 'Portfolio',
  accent: CLAY,
  accentSoft: '#F3E3D8',
  preview: 'linear-gradient(135deg,#1A1613 0%,#4A3A2E 52%,#C2703B 130%)',
  html: `
<header style="display:flex;align-items:center;justify-content:space-between;gap:12px;padding:18px 20px;background:${PAPER};border-bottom:1px solid #DED5C6">
  <strong style="font-family:${SERIF};font-size:15px;font-weight:500;letter-spacing:0.02em;color:${INK}">Ines Moreau</strong>
  <nav style="display:inline-flex;gap:14px;font-size:9.5px;font-weight:800;letter-spacing:0.14em;text-transform:uppercase;color:${MUTED}">
    <a href="#work" style="color:inherit;text-decoration:none">Work</a>
    <a href="#about" style="color:inherit;text-decoration:none">About</a>
    <a href="#contact" style="color:${CLAY};text-decoration:none">Contact</a>
  </nav>
</header>

<section style="padding:clamp(24px,7vw,34px) 20px 10px;background:${PAPER}">
  <p style="margin:0;font-size:9px;font-weight:800;letter-spacing:0.24em;text-transform:uppercase;color:${CLAY}">Photographer · Cape Town</p>
  <h1 style="margin:14px 0 0;font-family:${SERIF};font-size:clamp(26px,8vw,40px);line-height:1.02;font-weight:500;letter-spacing:-0.02em;color:${INK}">Light,<br/>held still.</h1>
  <p style="margin:14px 0 0;max-width:320px;font-size:12.5px;line-height:1.75;color:${MUTED}">Editorial and brand photography for people who would rather be seen than styled. Shooting film and digital since 2014.</p>

  <div style="position:relative;height:340px;margin-top:22px">
    <div style="position:absolute;left:0;top:0;width:72%;height:300px;border-radius:8px;overflow:hidden;box-shadow:0 30px 60px -38px rgba(26,22,19,0.8)">${img('photo-1529626455594-4ff0802cfb7e', 'Portrait in natural light', 800)}</div>
    <div style="position:absolute;right:0;bottom:0;width:46%;height:180px;border-radius:8px;overflow:hidden;border:5px solid ${PAPER};box-shadow:0 24px 44px -30px rgba(26,22,19,0.7)">${img('photo-1519681393784-d120267933ba', 'Mountain at dusk', 500)}</div>
    <span style="position:absolute;left:8px;bottom:22px;padding:6px 10px;border-radius:999px;background:rgba(241,236,227,0.92);font-size:8.5px;font-weight:800;letter-spacing:0.12em;text-transform:uppercase;color:${INK}">Kodak Portra 400</span>
  </div>

  <div style="display:flex;flex-wrap:wrap;gap:18px;margin-top:22px;padding-top:18px;border-top:1px solid #DED5C6">
    <div style="flex:1 1 90px"><p style="margin:0;font-family:${DISPLAY};font-size:19px;color:${INK}">120+</p><p style="margin:2px 0 0;font-size:8.5px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;color:${MUTED}">Stories shot</p></div>
    <div style="flex:1 1 90px"><p style="margin:0;font-family:${DISPLAY};font-size:19px;color:${INK}">11</p><p style="margin:2px 0 0;font-size:8.5px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;color:${MUTED}">Years behind the lens</p></div>
    <div style="flex:1 1 90px"><p style="margin:0;font-family:${DISPLAY};font-size:19px;color:${INK}">6</p><p style="margin:2px 0 0;font-size:8.5px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;color:${MUTED}">Cities</p></div>
  </div>
</section>

<section id="work" style="padding:26px 20px;background:${PAPER}">
  <div style="display:flex;align-items:baseline;justify-content:space-between;gap:10px;margin-bottom:14px">
    <h2 style="margin:0;font-family:${SERIF};font-size:clamp(20px,6vw,23px);font-weight:500;color:${INK}">Selected frames</h2>
    <span style="font-size:9px;font-weight:800;letter-spacing:0.12em;text-transform:uppercase;color:${MUTED}">2019 — 2026</span>
  </div>
  <div style="display:flex;flex-wrap:wrap;gap:12px">${gallery}</div>
</section>

<section id="about" style="background:${INK};color:${PAPER};padding:26px 20px">
  <div style="display:flex;flex-wrap:wrap;gap:16px;align-items:center">
    <div style="flex:0 0 110px;height:140px;border-radius:6px;overflow:hidden">${img('photo-1494790108377-be9c29b29330', 'Ines Moreau', 400)}</div>
    <div style="flex:1 1 180px">
      <p style="margin:0;font-size:9px;font-weight:800;letter-spacing:0.22em;text-transform:uppercase;color:${CLAY}">About</p>
      <h2 style="margin:10px 0 0;font-family:${SERIF};font-size:clamp(20px,6vw,22px);line-height:1.2;font-weight:500">I wait for the second before the pose.</h2>
      <p style="margin:10px 0 0;font-size:12px;line-height:1.75;color:rgba(241,236,227,0.68)">Born in Lyon, based in Cape Town. I work with slow fashion labels, magazines and founders — usually one or two projects a month, always with the same small team.</p>
      <a href="#contact" style="display:inline-block;margin-top:14px;font-size:9.5px;font-weight:800;letter-spacing:0.14em;text-transform:uppercase;color:${PAPER};border-bottom:1px solid ${CLAY};padding-bottom:3px;text-decoration:none">Start a conversation</a>
    </div>
  </div>
</section>

<section style="padding:26px 20px;background:${PAPER}">
  <h2 style="margin:0 0 14px;font-family:${SERIF};font-size:clamp(20px,6vw,22px);font-weight:500;color:${INK}">Ways to work together</h2>
  <div style="display:grid;gap:9px">
    <article style="display:flex;align-items:center;justify-content:space-between;gap:12px;padding:15px;border-radius:10px;background:#fff;border:1px solid #E2DACD">
      <div><h3 style="margin:0;font-family:${SERIF};font-size:15px;font-weight:500;color:${INK}">Editorial story</h3><p style="margin:3px 0 0;font-size:10.5px;line-height:1.5;color:${MUTED}">Half or full day · 25–40 final frames</p></div>
      <span style="font-size:11px;font-weight:700;color:${CLAY};white-space:nowrap">from R8,500</span>
    </article>
    <article style="display:flex;align-items:center;justify-content:space-between;gap:12px;padding:15px;border-radius:10px;background:#fff;border:1px solid #E2DACD">
      <div><h3 style="margin:0;font-family:${SERIF};font-size:15px;font-weight:500;color:${INK}">Brand campaign</h3><p style="margin:3px 0 0;font-size:10.5px;line-height:1.5;color:${MUTED}">Concept, casting, two-day shoot</p></div>
      <span style="font-size:11px;font-weight:700;color:${CLAY};white-space:nowrap">from R24,000</span>
    </article>
    <article style="display:flex;align-items:center;justify-content:space-between;gap:12px;padding:15px;border-radius:10px;background:#fff;border:1px solid #E2DACD">
      <div><h3 style="margin:0;font-family:${SERIF};font-size:15px;font-weight:500;color:${INK}">Weddings &amp; portraits</h3><p style="margin:3px 0 0;font-size:10.5px;line-height:1.5;color:${MUTED}">Documentary style · film + digital</p></div>
      <span style="font-size:11px;font-weight:700;color:${CLAY};white-space:nowrap">from R12,000</span>
    </article>
  </div>
</section>

<section id="contact" style="padding:clamp(24px,7vw,34px) 20px;background:${CLAY};color:#fff;text-align:center">
  <p style="margin:0;font-size:9px;font-weight:800;letter-spacing:0.24em;text-transform:uppercase;color:rgba(255,255,255,0.75)">Booking 2026</p>
  <h2 style="margin:12px 0 0;font-family:${SERIF};font-size:clamp(20px,6vw,27px);line-height:1.15;font-weight:500">Let’s make something<br/>worth printing.</h2>
  <p style="margin:10px auto 0;max-width:280px;font-size:12px;line-height:1.65;color:rgba(255,255,255,0.85)">Tell me the story, the dates and the feeling. I reply within two days.</p>
  <a href="mailto:hello@inesmoreau.com" style="display:inline-block;margin-top:18px;padding:12px 24px;border-radius:2px;background:${INK};color:${PAPER};font-size:10px;font-weight:800;letter-spacing:0.14em;text-transform:uppercase;text-decoration:none">hello@inesmoreau.com</a>
</section>

<footer style="padding:20px;background:${PAPER};text-align:center;border-top:1px solid #DED5C6">
  <p style="margin:0;font-size:9px;font-weight:700;letter-spacing:0.14em;text-transform:uppercase;color:${MUTED}">Instagram · Behance · © 2026 Ines Moreau</p>
</footer>`,
  css: baseCss(PAPER),
};

export default aperture;
