import { baseCss, FONT, DISPLAY, img } from './shared';

const PAPER = '#F3F1EC';
const INK = '#17191A';
const RUST = '#B4552F';
const MUTED = '#6C6E6B';
const LINE = '#DCD8CF';

const projects = [
  { photo: 'photo-1487958449943-2429e8be8625', name: 'Cliff House', meta: 'Residential · Hermanus · 2025' },
  { photo: 'photo-1511818966892-d7d671e672a2', name: 'The Long Gallery', meta: 'Cultural · Cape Town · 2024' },
  { photo: 'photo-1600585154340-be6161a56a0c', name: 'Courtyard Nine', meta: 'Residential · Stellenbosch · 2024' },
  { photo: 'photo-1600607687939-ce8a6c25118c', name: 'Studio Annex', meta: 'Workplace · Woodstock · 2023' },
]
  .map(
    (project) => `
    <figure style="flex:1 1 150px;margin:0;min-width:0">
      <div style="height:190px;border-radius:3px;overflow:hidden;background:#DDD8CE">${img(project.photo, project.name, 700)}</div>
      <figcaption style="margin-top:9px">
        <p style="margin:0;font-family:${DISPLAY};font-size:13px;font-weight:600;color:${INK}">${project.name}</p>
        <p style="margin:3px 0 0;font-size:8.5px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;color:${MUTED}">${project.meta}</p>
      </figcaption>
    </figure>`
  )
  .join('');

const studio = {
  id: 'atelier',
  name: 'Atelier',
  tagline: 'Architecture practice',
  category: 'Architecture',
  accent: RUST,
  accentSoft: '#F1E2D8',
  preview: 'linear-gradient(135deg,#17191A 0%,#4A4B48 55%,#B4552F 130%)',
  html: `
<header style="display:flex;align-items:center;justify-content:space-between;gap:12px;padding:18px 22px;background:${PAPER};border-bottom:1px solid ${LINE}">
  <strong style="font-family:${DISPLAY};font-size:13px;font-weight:700;letter-spacing:0.18em;color:${INK}">ATELIER NORTH</strong>
  <nav style="display:inline-flex;gap:16px;font-size:9.5px;font-weight:700;letter-spacing:0.14em;text-transform:uppercase;color:${MUTED}">
    <a href="#work" style="color:inherit;text-decoration:none">Work</a>
    <a href="#practice" style="color:inherit;text-decoration:none">Practice</a>
    <a href="#contact" style="color:inherit;text-decoration:none">Contact</a>
  </nav>
  <a href="#contact" style="font-size:9.5px;font-weight:800;letter-spacing:0.14em;text-transform:uppercase;color:${INK};text-decoration:none;border-bottom:1px solid ${INK};padding-bottom:2px;white-space:nowrap">Start a project</a>
</header>

<section style="position:relative;height:480px;overflow:hidden;background:#20211F">
  ${img('photo-1600566753086-00f18fb6b3ea', 'Concrete house opening onto a courtyard', 1200, 'position:absolute;inset:0;')}
  <div style="position:absolute;inset:0;background:linear-gradient(180deg,rgba(23,25,26,0.35) 0%,rgba(23,25,26,0.05) 40%,rgba(23,25,26,0.86) 100%)"></div>
  <div style="position:absolute;left:0;right:0;bottom:0;padding:30px 22px;color:${PAPER}">
    <p style="margin:0;font-size:8.5px;font-weight:800;letter-spacing:0.24em;text-transform:uppercase;color:rgba(243,241,236,0.7)">Cape Town · Est. 2011</p>
    <h1 style="margin:14px 0 0;font-family:${DISPLAY};font-size:clamp(28px,8vw,42px);line-height:1.02;letter-spacing:-0.035em">Buildings that<br/>hold light.</h1>
    <p style="margin:14px 0 0;max-width:330px;font-size:12.5px;line-height:1.7;color:rgba(243,241,236,0.78)">A small practice working between landscape and structure — houses, galleries and quiet public rooms.</p>
  </div>
</section>

<section style="display:flex;flex-wrap:wrap;gap:14px;padding:20px 22px;background:${INK};color:${PAPER}">
  <p style="flex:1 1 220px;margin:0;font-size:11.5px;line-height:1.75;color:rgba(243,241,236,0.72)">We design slowly, build in stone, timber and light, and stay on site from the first sketch to the final handover.</p>
  <div style="display:flex;flex-wrap:wrap;gap:18px">
    <div><p style="margin:0;font-family:${DISPLAY};font-size:17px">24</p><p style="margin:2px 0 0;font-size:8px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;color:rgba(243,241,236,0.45)">Built</p></div>
    <div><p style="margin:0;font-family:${DISPLAY};font-size:17px">14</p><p style="margin:2px 0 0;font-size:8px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;color:rgba(243,241,236,0.45)">Years</p></div>
    <div><p style="margin:0;font-family:${DISPLAY};font-size:17px">9</p><p style="margin:2px 0 0;font-size:8px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;color:rgba(243,241,236,0.45)">Awards</p></div>
  </div>
</section>

<section id="work" style="padding:clamp(28px,7vw,40px) 22px;background:${PAPER}">
  <div style="display:flex;align-items:baseline;justify-content:space-between;gap:10px">
    <h2 style="margin:0;font-family:${DISPLAY};font-size:clamp(20px,6vw,25px);letter-spacing:-0.03em;color:${INK}">Selected work</h2>
    <span style="font-size:8.5px;font-weight:800;letter-spacing:0.14em;text-transform:uppercase;color:${RUST}">2023 — 2026</span>
  </div>
  <p style="margin:7px 0 18px;font-size:11.5px;line-height:1.6;color:${MUTED}">Four projects that show how we work: restrained plans, generous openings, materials left honest.</p>
  <div style="display:flex;flex-wrap:wrap;gap:14px">${projects}</div>
</section>

<section id="practice" style="display:flex;flex-wrap:wrap;gap:0;background:#E9E5DC;border-top:1px solid ${LINE}">
  <div style="flex:1 1 250px;padding:clamp(24px,7vw,36px) 22px">
    <p style="margin:0;font-size:8.5px;font-weight:800;letter-spacing:0.2em;text-transform:uppercase;color:${RUST}">The practice</p>
    <h2 style="margin:11px 0 0;font-family:${DISPLAY};font-size:clamp(20px,6vw,25px);line-height:1.15;letter-spacing:-0.03em;color:${INK}">Six architects.<br/>One workshop.</h2>
    <p style="margin:12px 0 0;font-size:11.5px;line-height:1.75;color:${MUTED}">No juniors hidden behind a principal — every project is drawn by the people who will stand on site and defend it.</p>
    <div style="margin-top:16px;display:flex;flex-direction:column;gap:0">
      <div style="display:flex;justify-content:space-between;padding:10px 0;border-top:1px solid #D6D1C6;font-size:11px;color:${INK}"><span>Architecture</span><span style="color:${MUTED}">Concept → handover</span></div>
      <div style="display:flex;justify-content:space-between;padding:10px 0;border-top:1px solid #D6D1C6;font-size:11px;color:${INK}"><span>Interiors</span><span style="color:${MUTED}">Furniture &amp; joinery</span></div>
      <div style="display:flex;justify-content:space-between;padding:10px 0;border-top:1px solid #D6D1C6;border-bottom:1px solid #D6D1C6;font-size:11px;color:${INK}"><span>Landscape</span><span style="color:${MUTED}">Planting &amp; water</span></div>
    </div>
  </div>
  <div style="flex:1 1 240px;min-height:300px;overflow:hidden">${img('photo-1503387762-592deb58ef4e', 'Architectural model on the studio table', 800)}</div>
</section>

<section style="padding:clamp(26px,7vw,36px) 22px;background:${PAPER};text-align:center">
  <p style="margin:0 auto;max-width:430px;font-family:${DISPLAY};font-size:clamp(17px,5vw,21px);line-height:1.45;letter-spacing:-0.02em;color:${INK}">“They found a house in a slope nobody else could build on — and made it feel inevitable.”</p>
  <p style="margin:12px 0 0;font-size:8.5px;font-weight:800;letter-spacing:0.18em;text-transform:uppercase;color:${MUTED}">Private client · Hermanus</p>
</section>

<section id="contact" style="display:flex;flex-wrap:wrap;gap:18px;padding:clamp(26px,7vw,38px) 22px;background:${INK};color:${PAPER}">
  <div style="flex:1 1 200px">
    <p style="margin:0;font-size:8.5px;font-weight:800;letter-spacing:0.2em;text-transform:uppercase;color:${RUST}">New projects</p>
    <h2 style="margin:11px 0 0;font-family:${DISPLAY};font-size:clamp(20px,6vw,25px);line-height:1.15;letter-spacing:-0.03em">Tell us about the site.</h2>
    <p style="margin:12px 0 0;font-size:11.5px;line-height:1.7;color:rgba(243,241,236,0.6)">We take on four projects a year. Send a short brief and we’ll reply within a week.</p>
    <p style="margin:16px 0 0;font-size:10.5px;line-height:1.8;color:rgba(243,241,236,0.5)">studio@ateliernorth.co.za<br/>+27 21 555 0148<br/>12 Bree Street, Cape Town</p>
  </div>
  <form style="flex:1 1 250px;padding:18px;border:1px solid rgba(243,241,236,0.16);border-radius:2px">
    <label style="display:block;font-size:8px;font-weight:800;letter-spacing:0.14em;text-transform:uppercase;color:rgba(243,241,236,0.45)">Name</label>
    <input type="text" placeholder="Your name" style="width:100%;margin:6px 0 12px;padding:11px 12px;border:1px solid rgba(243,241,236,0.2);border-radius:2px;background:rgba(255,255,255,0.04);color:${PAPER};font-size:12px;font-family:${FONT}" />
    <label style="display:block;font-size:8px;font-weight:800;letter-spacing:0.14em;text-transform:uppercase;color:rgba(243,241,236,0.45)">Email</label>
    <input type="email" placeholder="you@email.com" style="width:100%;margin:6px 0 12px;padding:11px 12px;border:1px solid rgba(243,241,236,0.2);border-radius:2px;background:rgba(255,255,255,0.04);color:${PAPER};font-size:12px;font-family:${FONT}" />
    <label style="display:block;font-size:8px;font-weight:800;letter-spacing:0.14em;text-transform:uppercase;color:rgba(243,241,236,0.45)">The project</label>
    <textarea rows="3" placeholder="Site, scale, timeline…" style="width:100%;margin:6px 0 0;padding:11px 12px;border:1px solid rgba(243,241,236,0.2);border-radius:2px;background:rgba(255,255,255,0.04);color:${PAPER};font-size:12px;font-family:${FONT};resize:vertical"></textarea>
    <button type="submit" style="width:100%;margin-top:13px;padding:12px;border:0;border-radius:2px;background:${RUST};color:#fff;font-size:9.5px;font-weight:800;letter-spacing:0.14em;text-transform:uppercase;cursor:pointer">Send the brief</button>
  </form>
</section>

<footer style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;padding:18px 22px;background:#0E0F10;color:rgba(243,241,236,0.4)">
  <strong style="font-size:10px;font-weight:700;letter-spacing:0.18em;color:rgba(243,241,236,0.7)">ATELIER NORTH</strong>
  <span style="font-size:9px;letter-spacing:0.08em">© 2026 · Cape Town · Instagram</span>
</footer>`,
  css: baseCss(PAPER),
};

export default studio;
