import { baseCss, FONT, DISPLAY, SERIF, avatar, img } from './shared';

const CREAM = '#FBF8F2';
const INK = '#1D2B24';
const GREEN = '#1F6F4A';
const SUN = '#E9A23B';
const MUTED = '#66716A';
const LINE = '#E4DED2';

const programs = [
  { icon: '🌱', name: 'School gardens', note: '42 gardens growing food and science lessons in under-resourced primary schools.' },
  { icon: '📚', name: 'Reading rooms', note: 'Afternoon literacy hubs staffed by trained volunteers, open six days a week.' },
  { icon: '🥣', name: 'Holiday meals', note: 'Nutritious lunches that keep 3,800 children fed through the school holidays.' },
]
  .map(
    (program) => `
    <article style="flex:1 1 150px;min-width:0;padding:17px;border-radius:16px;background:#fff;border:1px solid ${LINE}">
      <span style="display:grid;place-items:center;width:34px;height:34px;border-radius:11px;background:#EAF4EC;font-size:15px">${program.icon}</span>
      <h3 style="margin:11px 0 0;font-family:${DISPLAY};font-size:13.5px;font-weight:600;color:${INK}">${program.name}</h3>
      <p style="margin:5px 0 0;font-size:11px;line-height:1.65;color:${MUTED}">${program.note}</p>
    </article>`
  )
  .join('');

const northstar = {
  id: 'northstar',
  name: 'Northstar',
  tagline: 'Community nonprofit',
  category: 'Nonprofit',
  accent: SUN,
  accentSoft: '#FBEEDC',
  preview: 'linear-gradient(135deg,#1D2B24 0%,#2F6B4C 55%,#E9A23B 135%)',
  html: `
<header style="display:flex;align-items:center;justify-content:space-between;gap:12px;padding:16px 20px;background:${CREAM};border-bottom:1px solid ${LINE}">
  <div style="display:flex;align-items:center;gap:8px">
    <span style="display:grid;place-items:center;width:27px;height:27px;border-radius:999px;background:${GREEN};color:${CREAM};font-size:12px">★</span>
    <strong style="font-family:${DISPLAY};font-size:15px;letter-spacing:-0.02em;color:${INK}">Northstar</strong>
  </div>
  <nav style="display:inline-flex;gap:14px;font-size:10.5px;font-weight:600;color:${MUTED}">
    <a href="#work" style="color:inherit;text-decoration:none">Our work</a>
    <a href="#impact" style="color:inherit;text-decoration:none">Impact</a>
    <a href="#story" style="color:inherit;text-decoration:none">Stories</a>
  </nav>
  <a href="#give" style="padding:9px 16px;border-radius:999px;background:${SUN};color:${INK};font-size:9.5px;font-weight:800;letter-spacing:0.08em;text-transform:uppercase;text-decoration:none;white-space:nowrap">Donate</a>
</header>

<section style="position:relative;height:430px;overflow:hidden;background:#24332B">
  ${img('photo-1488521787991-ed7bbaae773c', 'Children reading together in a classroom', 1200, 'position:absolute;inset:0;')}
  <div style="position:absolute;inset:0;background:linear-gradient(180deg,rgba(29,43,36,0.55) 0%,rgba(29,43,36,0.18) 40%,rgba(29,43,36,0.92) 100%)"></div>
  <div style="position:absolute;left:0;right:0;bottom:0;padding:28px 22px;color:${CREAM}">
    <p style="margin:0;font-size:8.5px;font-weight:800;letter-spacing:0.24em;text-transform:uppercase;color:#F3C98A">Every child, every day · Western Cape</p>
    <h1 style="margin:14px 0 0;font-family:${SERIF};font-size:clamp(28px,8vw,40px);line-height:1.06;font-weight:500;letter-spacing:-0.01em">Small daily things,<br/>done for years.</h1>
    <p style="margin:12px 0 0;max-width:320px;font-size:12.5px;line-height:1.7;color:rgba(251,248,242,0.78)">We build gardens, reading rooms and holiday meals with the schools that need them — then stay for a decade.</p>
    <div style="display:flex;flex-wrap:wrap;gap:9px;margin-top:20px">
      <a href="#give" style="padding:13px 24px;border-radius:999px;background:${SUN};color:${INK};font-size:10.5px;font-weight:800;text-decoration:none">Give monthly</a>
      <a href="#work" style="padding:13px 24px;border-radius:999px;border:1px solid rgba(251,248,242,0.3);color:${CREAM};font-size:10.5px;font-weight:700;text-decoration:none">See our work</a>
    </div>
  </div>
</section>

<section style="display:flex;flex-wrap:wrap;gap:14px;padding:20px 22px;background:${GREEN};color:${CREAM}">
  <div style="flex:1 1 100px;text-align:center"><p style="margin:0;font-family:${DISPLAY};font-size:clamp(20px,6vw,23px)">42</p><p style="margin:3px 0 0;font-size:8px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;color:rgba(251,248,242,0.6)">School gardens</p></div>
  <div style="flex:1 1 100px;text-align:center"><p style="margin:0;font-family:${DISPLAY};font-size:clamp(20px,6vw,23px)">3,800</p><p style="margin:3px 0 0;font-size:8px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;color:rgba(251,248,242,0.6)">Children fed</p></div>
  <div style="flex:1 1 100px;text-align:center"><p style="margin:0;font-family:${DISPLAY};font-size:clamp(20px,6vw,23px)">91%</p><p style="margin:3px 0 0;font-size:8px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;color:rgba(251,248,242,0.6)">Goes to programmes</p></div>
</section>

<section style="display:flex;flex-wrap:wrap;gap:16px;align-items:center;padding:clamp(26px,7vw,38px) 22px;background:${CREAM}">
  <div style="flex:1 1 230px">
    <p style="margin:0;font-size:8.5px;font-weight:800;letter-spacing:0.2em;text-transform:uppercase;color:${SUN}">Why we exist</p>
    <h2 style="margin:11px 0 0;font-family:${SERIF};font-size:clamp(21px,6vw,26px);line-height:1.16;font-weight:500;color:${INK}">Hunger is a timetable problem.</h2>
    <p style="margin:12px 0 0;font-size:11.5px;line-height:1.75;color:${MUTED}">A child who eats at school learns. A child who doesn’t, can’t. So we close the gaps the calendar leaves open — holidays, weekends, the long afternoons — with food, books and someone who remembers their name.</p>
  </div>
  <div style="flex:1 1 200px;height:220px;border-radius:16px;overflow:hidden">${img('photo-1497486751825-1233686d5d80', 'Volunteers preparing meals', 700)}</div>
</section>

<section id="work" style="padding:6px 22px clamp(26px,7vw,36px);background:${CREAM}">
  <h2 style="margin:0 0 14px;font-family:${SERIF};font-size:clamp(20px,6vw,25px);font-weight:500;color:${INK}">Three things we do well</h2>
  <div style="display:flex;flex-wrap:wrap;gap:10px">${programs}</div>
</section>

<section id="impact" style="padding:clamp(26px,7vw,36px) 22px;background:#F3EDE2;text-align:center">
  <p style="margin:0 auto;max-width:440px;font-family:${SERIF};font-size:clamp(17px,5vw,21px);line-height:1.5;font-style:italic;color:${INK}">“The reading room is the reason my daughter passed matric. She now volunteers there on Saturdays.”</p>
  <div style="display:flex;align-items:center;justify-content:center;gap:9px;margin-top:14px">
    ${avatar('photo-1531123897727-8f129e1688ce', 'Nomsa', 34)}
    <span style="text-align:left"><span style="display:block;font-size:11px;font-weight:700;color:${INK}">Nomsa</span><span style="display:block;font-size:9.5px;color:${MUTED}">Parent · Khayelitsha</span></span>
  </div>
</section>

<section id="story" style="display:flex;flex-wrap:wrap;gap:0;background:${INK};color:${CREAM}">
  <div style="flex:1 1 240px;min-height:260px;overflow:hidden">${img('photo-1509099836639-18ba1795216d', 'Community gathering in the garden', 800)}</div>
  <div style="flex:1 1 250px;padding:clamp(24px,7vw,36px) 22px">
    <p style="margin:0;font-size:8.5px;font-weight:800;letter-spacing:0.2em;text-transform:uppercase;color:${SUN}">Where your money goes</p>
    <h2 style="margin:11px 0 0;font-family:${SERIF};font-size:clamp(20px,6vw,25px);line-height:1.16;font-weight:500">R250 feeds a child for a month.</h2>
    <p style="margin:12px 0 0;font-size:11.5px;line-height:1.75;color:rgba(251,248,242,0.65)">R1,200 plants a garden. R4,500 keeps a reading room open for a term. We publish audited accounts every year, line by line.</p>
    <a href="#give" style="display:inline-block;margin-top:18px;padding:12px 22px;border-radius:999px;background:${SUN};color:${INK};font-size:10px;font-weight:800;letter-spacing:0.1em;text-transform:uppercase;text-decoration:none">Support a programme</a>
  </div>
</section>

<section id="give" style="padding:clamp(26px,7vw,38px) 22px;background:${CREAM};text-align:center">
  <p style="margin:0;font-size:8.5px;font-weight:800;letter-spacing:0.2em;text-transform:uppercase;color:${SUN}">Monthly giving</p>
  <h2 style="margin:10px 0 0;font-family:${SERIF};font-size:clamp(21px,6vw,26px);font-weight:500;color:${INK}">Steady beats spectacular.</h2>
  <p style="margin:8px auto 0;max-width:310px;font-size:11.5px;line-height:1.65;color:${MUTED}">Monthly gifts let us plan a whole year of meals and books. Cancel any time, no phone call needed.</p>
  <form style="max-width:400px;margin:18px auto 0;padding:18px;border-radius:16px;background:#fff;border:1px solid ${LINE};text-align:left">
    <div style="display:flex;flex-wrap:wrap;gap:7px">
      <span style="flex:1 1 60px;padding:9px;border-radius:8px;border:1px solid ${GREEN};background:#EAF4EC;color:${GREEN};font-size:11px;font-weight:800;text-align:center">R250</span>
      <span style="flex:1 1 60px;padding:9px;border-radius:8px;border:1px solid ${LINE};color:${MUTED};font-size:11px;font-weight:700;text-align:center">R500</span>
      <span style="flex:1 1 60px;padding:9px;border-radius:8px;border:1px solid ${LINE};color:${MUTED};font-size:11px;font-weight:700;text-align:center">R1,200</span>
    </div>
    <input type="email" placeholder="Email address" style="width:100%;margin-top:10px;padding:11px 12px;border:1px solid ${LINE};border-radius:8px;background:${CREAM};color:${INK};font-size:12px;font-family:${FONT}" />
    <button type="submit" style="width:100%;margin-top:10px;padding:12px;border:0;border-radius:8px;background:${GREEN};color:#fff;font-size:10.5px;font-weight:800;cursor:pointer">Give R250 monthly</button>
    <p style="margin:9px 0 0;font-size:8.5px;line-height:1.5;color:${MUTED};text-align:center">Section 18A tax certificate issued automatically.</p>
  </form>
</section>

<footer style="padding:20px;background:${INK};text-align:center">
  <strong style="font-family:${DISPLAY};font-size:12px;color:${CREAM}">Northstar Foundation</strong>
  <p style="margin:6px 0 0;font-size:9px;letter-spacing:0.06em;color:rgba(251,248,242,0.4)">NPO 118-442 · Cape Town · hello@northstar.org.za · © 2026</p>
</footer>`,
  css: baseCss(CREAM),
};

export default northstar;
