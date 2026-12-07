import { baseCss, FONT, DISPLAY, avatar, img } from './shared';

const BG = '#F7F8FC';
const INK = '#141A2E';
const INDIGO = '#4F46E5';
const AMBER = '#E39A16';
const MUTED = '#5F6678';
const LINE = '#E3E6F0';

const modules = [
  { number: '01', name: 'Find the real problem', note: 'Interviews, jobs-to-be-done, and the questions that change a roadmap.' },
  { number: '02', name: 'Sketch before you build', note: 'Four sketches, one decision, in an afternoon instead of a sprint.' },
  { number: '03', name: 'Prototype with real content', note: 'Figma flows that survive contact with actual data.' },
  { number: '04', name: 'Test without a lab', note: 'Five-user studies you can run yourself, on a Tuesday.' },
  { number: '05', name: 'Ship and measure', note: 'Instrument the bet, read the result, write it down.' },
  { number: '06', name: 'Present so it lands', note: 'The one-page narrative that gets a decision in the room.' },
]
  .map(
    (module) => `
    <div style="display:flex;align-items:baseline;gap:12px;padding:13px 0;border-top:1px solid ${LINE}">
      <span style="font-family:${DISPLAY};font-size:10px;font-weight:700;color:${INDIGO}">${module.number}</span>
      <div style="flex:1 1 auto;min-width:0">
        <p style="margin:0;font-size:12.5px;font-weight:600;color:${INK}">${module.name}</p>
        <p style="margin:3px 0 0;font-size:10.5px;line-height:1.55;color:${MUTED}">${module.note}</p>
      </div>
    </div>`
  )
  .join('');

const scholar = {
  id: 'scholar',
  name: 'Scholar',
  tagline: 'Online course',
  category: 'Education',
  accent: INDIGO,
  accentSoft: '#E9E9FF',
  preview: 'linear-gradient(135deg,#141A2E 0%,#2D3283 55%,#4F46E5 130%)',
  html: `
<header style="display:flex;align-items:center;justify-content:space-between;gap:12px;padding:15px 20px;background:${BG};border-bottom:1px solid ${LINE}">
  <div style="display:flex;align-items:center;gap:8px">
    <span style="display:grid;place-items:center;width:28px;height:28px;border-radius:9px;background:${INDIGO};color:#fff;font-size:13px;font-weight:800">S</span>
    <strong style="font-family:${DISPLAY};font-size:16px;letter-spacing:-0.02em;color:${INK}">Scholar</strong>
  </div>
  <nav style="display:inline-flex;gap:14px;font-size:10.5px;font-weight:600;color:${MUTED}">
    <a href="#curriculum" style="color:inherit;text-decoration:none">Curriculum</a>
    <a href="#teacher" style="color:inherit;text-decoration:none">Teacher</a>
    <a href="#enrol" style="color:inherit;text-decoration:none">Enrol</a>
  </nav>
  <a href="#enrol" style="padding:9px 16px;border-radius:9px;background:${INDIGO};color:#fff;font-size:10px;font-weight:800;text-decoration:none;white-space:nowrap">Enrol now</a>
</header>

<section style="display:flex;flex-wrap:wrap;gap:0;padding:clamp(28px,7vw,44px) 20px;background:${BG};background-image:radial-gradient(70% 60% at 15% 0%,rgba(79,70,229,0.1),transparent 60%)">
  <div style="flex:1 1 260px;padding-right:8px">
    <span style="display:inline-flex;align-items:center;gap:6px;padding:5px 11px;border-radius:999px;background:#EDEBFF;color:${INDIGO};font-size:8.5px;font-weight:800;letter-spacing:0.12em;text-transform:uppercase">Cohort 12 · starts 4 March</span>
    <h1 style="margin:15px 0 0;font-family:${DISPLAY};font-size:clamp(28px,8vw,40px);line-height:1.04;letter-spacing:-0.045em;color:${INK}">Learn product<br/>craft in six<br/>focused weeks.</h1>
    <p style="margin:14px 0 0;max-width:330px;font-size:12.5px;line-height:1.7;color:${MUTED}">A live, small-group course for people who already ship — and want to ship things that work. Twelve seats, two evenings a week.</p>
    <div style="display:flex;flex-wrap:wrap;gap:9px;margin-top:22px">
      <a href="#enrol" style="padding:13px 24px;border-radius:10px;background:${INDIGO};color:#fff;font-size:11px;font-weight:800;text-decoration:none;box-shadow:0 18px 36px -20px rgba(79,70,229,0.75)">Claim a seat — R4,800</a>
      <a href="#curriculum" style="padding:13px 24px;border-radius:10px;border:1px solid ${LINE};background:#fff;color:${INK};font-size:11px;font-weight:700;text-decoration:none">See the curriculum</a>
    </div>
    <div style="display:flex;align-items:center;gap:9px;margin-top:22px">
      <span style="display:flex">${avatar('photo-1494790108377-be9c29b29330', 'Alumna', 28)}${avatar('photo-1500648767791-00dcc994a43e', 'Alumnus', 28)}${avatar('photo-1534528741775-53994a69daeb', 'Alumna', 28)}</span>
      <span style="font-size:10.5px;color:${MUTED}"><strong style="color:${INK}">640</strong> alumni · 4.9 average rating</span>
    </div>
  </div>
  <div style="flex:1 1 250px;margin-top:10px">
    <div style="border-radius:18px;border:1px solid ${LINE};background:#fff;box-shadow:0 36px 70px -50px rgba(20,26,46,0.4);overflow:hidden">
      <div style="height:150px;overflow:hidden">${img('photo-1522202176988-66273c2fd55f', 'Students working together', 700)}</div>
      <div style="padding:15px">
        <div style="display:flex;align-items:center;justify-content:space-between">
          <span style="font-size:8.5px;font-weight:800;letter-spacing:0.12em;text-transform:uppercase;color:${INDIGO}">Live cohort</span>
          <span style="padding:3px 8px;border-radius:999px;background:#FFF4DE;color:${AMBER};font-size:8px;font-weight:800">4 seats left</span>
        </div>
        <p style="margin:9px 0 0;font-family:${DISPLAY};font-size:15px;line-height:1.35;color:${INK}">Product Craft: from idea to shipped</p>
        <p style="margin:6px 0 0;font-size:10.5px;line-height:1.6;color:${MUTED}">Six weeks · Tue &amp; Thu 18:30 SAST · recordings included</p>
        <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:12px">
          <span style="padding:4px 8px;border-radius:999px;background:${BG};border:1px solid ${LINE};font-size:8.5px;font-weight:700;color:${MUTED}">Live sessions</span>
          <span style="padding:4px 8px;border-radius:999px;background:${BG};border:1px solid ${LINE};font-size:8.5px;font-weight:700;color:${MUTED}">Templates</span>
          <span style="padding:4px 8px;border-radius:999px;background:${BG};border:1px solid ${LINE};font-size:8.5px;font-weight:700;color:${MUTED}">Feedback</span>
        </div>
        <a href="#enrol" style="display:block;margin-top:13px;padding:11px;border-radius:9px;background:${INK};color:#fff;font-size:10.5px;font-weight:800;text-align:center;text-decoration:none">Reserve my seat</a>
      </div>
    </div>
  </div>
</section>

<section id="curriculum" style="padding:clamp(26px,7vw,38px) 20px;background:#fff;border-top:1px solid ${LINE};border-bottom:1px solid ${LINE}">
  <div style="display:flex;align-items:baseline;justify-content:space-between;gap:10px">
    <h2 style="margin:0;font-family:${DISPLAY};font-size:clamp(20px,6vw,25px);letter-spacing:-0.03em;color:${INK}">Six weeks, six moves</h2>
    <span style="font-size:8.5px;font-weight:800;letter-spacing:0.12em;text-transform:uppercase;color:${INDIGO}">~4 hrs / week</span>
  </div>
  <div style="margin-top:10px">${modules}</div>
</section>

<section id="teacher" style="display:flex;flex-wrap:wrap;gap:16px;align-items:center;padding:clamp(24px,7vw,36px) 20px;background:${BG}">
  <div style="flex:0 0 auto">${avatar('photo-1573496359142-b8d87734a5a2', 'Naledi Dube', 64)}</div>
  <div style="flex:1 1 230px">
    <p style="margin:0;font-size:8.5px;font-weight:800;letter-spacing:0.16em;text-transform:uppercase;color:${INDIGO}">Your teacher</p>
    <p style="margin:8px 0 0;font-family:${DISPLAY};font-size:15px;color:${INK}">Naledi Dube</p>
    <p style="margin:5px 0 0;font-size:11.5px;line-height:1.7;color:${MUTED}">Fourteen years in product, most recently leading a 40-person team at Northwind. Teaches the way she works: small bets, written down, tested early.</p>
  </div>
  <div style="display:flex;flex-wrap:wrap;gap:16px">
    <div><p style="margin:0;font-family:${DISPLAY};font-size:16px;color:${INK}">14</p><p style="margin:2px 0 0;font-size:8px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;color:${MUTED}">Years</p></div>
    <div><p style="margin:0;font-family:${DISPLAY};font-size:16px;color:${INK}">640</p><p style="margin:2px 0 0;font-size:8px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;color:${MUTED}">Alumni</p></div>
  </div>
</section>

<section style="padding:6px 20px clamp(26px,7vw,36px);background:${BG}">
  <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px">
    <div style="padding:15px;border-radius:14px;background:#fff;border:1px solid ${LINE}"><p style="margin:0;font-size:11.5px;font-weight:700;color:${INK}">Ship a real feature</p><p style="margin:4px 0 0;font-size:10.5px;line-height:1.6;color:${MUTED}">You leave with something live, not a certificate.</p></div>
    <div style="padding:15px;border-radius:14px;background:#fff;border:1px solid ${LINE}"><p style="margin:0;font-size:11.5px;font-weight:700;color:${INK}">Feedback every week</p><p style="margin:4px 0 0;font-size:10.5px;line-height:1.6;color:${MUTED}">Small groups mean your work is actually read.</p></div>
    <div style="padding:15px;border-radius:14px;background:#fff;border:1px solid ${LINE}"><p style="margin:0;font-size:11.5px;font-weight:700;color:${INK}">Keep the templates</p><p style="margin:4px 0 0;font-size:10.5px;line-height:1.6;color:${MUTED}">Scripts, canvases and review decks, free to reuse.</p></div>
  </div>
</section>

<section id="enrol" style="padding:clamp(26px,7vw,38px) 20px;background:${INK};color:#fff;text-align:center">
  <p style="margin:0;font-size:8.5px;font-weight:800;letter-spacing:0.2em;text-transform:uppercase;color:#A5B4FC">Cohort 12</p>
  <h2 style="margin:10px 0 0;font-family:${DISPLAY};font-size:clamp(21px,6vw,27px);letter-spacing:-0.035em">Twelve seats. Two evenings a week.</h2>
  <p style="margin:8px auto 0;max-width:320px;font-size:11.5px;line-height:1.65;color:rgba(255,255,255,0.65)">R4,800 once-off, or three payments of R1,700. Full refund after week one if it isn’t for you.</p>
  <form style="display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin:18px auto 0;max-width:420px">
    <input type="email" placeholder="Email address" style="flex:1 1 180px;padding:12px 14px;border:1px solid rgba(255,255,255,0.2);border-radius:9px;background:rgba(255,255,255,0.06);color:#fff;font-size:12px;font-family:${FONT}" />
    <button type="submit" style="padding:12px 22px;border:0;border-radius:9px;background:${INDIGO};color:#fff;font-size:10.5px;font-weight:800;cursor:pointer">Reserve a seat</button>
  </form>
</section>

<footer style="padding:20px;background:#0D1222;text-align:center">
  <strong style="font-family:${DISPLAY};font-size:12px;color:#fff">Scholar</strong>
  <p style="margin:6px 0 0;font-size:9px;letter-spacing:0.06em;color:rgba(255,255,255,0.4)">Cape Town · hello@scholar.school · © 2026</p>
</footer>`,
  css: baseCss(BG),
};

export default scholar;
