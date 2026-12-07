import { baseCss, FONT, DISPLAY, avatar, img } from './shared';

const NIGHT = '#0C0C10';
const CREAM = '#F5F2EA';
const NEON = '#C8FF3D';
const MUTED = 'rgba(245,242,234,0.6)';
const BORDER = 'rgba(245,242,234,0.12)';

const wave = [30, 52, 40, 74, 58, 88, 44, 66, 92, 50, 78, 36, 62, 84, 48, 70, 96, 54, 76, 42]
  .map(
    (height) =>
      `<span style="flex:1;height:${height}%;border-radius:2px;background:${
        height > 70 ? NEON : 'rgba(245,242,234,0.28)'
      }"></span>`
  )
  .join('');

const episodes = [
  { number: 'E42', title: 'The quiet cost of always shipping', guest: 'with Naledi Dube · product lead', time: '48 min' },
  { number: 'E41', title: 'Designing for the second visit', guest: 'with Tomas Berg · Forma', time: '52 min' },
  { number: 'E40', title: 'What we got wrong about growth', guest: 'with Maya Chen · Lumen', time: '41 min' },
]
  .map(
    (episode) => `
    <div style="display:flex;align-items:center;gap:12px;padding:14px 0;border-top:1px solid ${BORDER}">
      <span style="font-family:${DISPLAY};font-size:10px;font-weight:700;color:${NEON}">${episode.number}</span>
      <div style="flex:1 1 auto;min-width:0">
        <p style="margin:0;font-size:12.5px;font-weight:600;color:${CREAM}">${episode.title}</p>
        <p style="margin:3px 0 0;font-size:10px;color:${MUTED}">${episode.guest}</p>
      </div>
      <span style="font-size:9.5px;color:rgba(245,242,234,0.4);white-space:nowrap">${episode.time}</span>
      <span style="display:grid;place-items:center;width:28px;height:28px;border-radius:999px;border:1px solid ${BORDER};color:${NEON};font-size:9px">▶</span>
    </div>`
  )
  .join('');

const cadence = {
  id: 'cadence',
  name: 'Cadence',
  tagline: 'Podcast & interviews',
  category: 'Media',
  accent: NEON,
  accentSoft: '#23280F',
  dark: true,
  preview: 'linear-gradient(135deg,#0C0C10 0%,#1D1D24 55%,#C8FF3D 150%)',
  html: `
<header style="display:flex;align-items:center;justify-content:space-between;gap:12px;padding:16px 20px;background:${NIGHT};border-bottom:1px solid ${BORDER}">
  <div style="display:flex;align-items:center;gap:8px">
    <span style="display:grid;place-items:center;width:27px;height:27px;border-radius:8px;background:${NEON};color:${NIGHT};font-size:12px">◉</span>
    <strong style="font-family:${DISPLAY};font-size:16px;letter-spacing:-0.02em;color:${CREAM}">Cadence</strong>
  </div>
  <nav style="display:inline-flex;gap:14px;font-size:10.5px;font-weight:600;color:${MUTED}">
    <a href="#episodes" style="color:inherit;text-decoration:none">Episodes</a>
    <a href="#hosts" style="color:inherit;text-decoration:none">Hosts</a>
    <a href="#listen" style="color:inherit;text-decoration:none">Listen</a>
  </nav>
  <a href="#listen" style="padding:9px 16px;border-radius:999px;background:${NEON};color:${NIGHT};font-size:9.5px;font-weight:800;letter-spacing:0.08em;text-transform:uppercase;text-decoration:none;white-space:nowrap">Subscribe</a>
</header>

<section style="display:flex;flex-wrap:wrap;gap:0;background:${NIGHT};background-image:radial-gradient(70% 60% at 80% 10%,rgba(200,255,61,0.14),transparent 60%)">
  <div style="flex:1 1 260px;padding:clamp(30px,8vw,48px) 22px">
    <span style="display:inline-flex;align-items:center;gap:6px;padding:5px 11px;border-radius:999px;border:1px solid ${BORDER};font-size:8.5px;font-weight:800;letter-spacing:0.14em;text-transform:uppercase;color:${MUTED}">New episode every Tuesday</span>
    <h1 style="margin:16px 0 0;font-family:${DISPLAY};font-size:clamp(29px,8vw,42px);line-height:1.02;letter-spacing:-0.045em;color:${CREAM}">Conversations<br/>worth the<br/><span style="color:${NEON}">commute.</span></h1>
    <p style="margin:14px 0 0;max-width:320px;font-size:12.5px;line-height:1.7;color:${MUTED}">Long-form interviews with the people quietly shaping how we build, sell and make things — recorded in one take.</p>
    <div style="display:flex;flex-wrap:wrap;gap:9px;margin-top:22px">
      <a href="#episodes" style="padding:13px 24px;border-radius:999px;background:${NEON};color:${NIGHT};font-size:10.5px;font-weight:800;text-decoration:none">Listen to the latest</a>
      <a href="#listen" style="padding:13px 24px;border-radius:999px;border:1px solid ${BORDER};color:${CREAM};font-size:10.5px;font-weight:700;text-decoration:none">All platforms</a>
    </div>
    <div style="display:flex;align-items:center;gap:9px;margin-top:24px">
      <span style="display:flex">${avatar('photo-1494790108377-be9c29b29330', 'Listener', 28)}${avatar('photo-1500648767791-00dcc994a43e', 'Listener', 28)}${avatar('photo-1534528741775-53994a69daeb', 'Listener', 28)}</span>
      <span style="font-size:10.5px;color:rgba(245,242,234,0.5)"><strong style="color:${CREAM}">84k</strong> monthly listeners</span>
    </div>
  </div>
  <div style="flex:1 1 250px;padding:clamp(24px,6vw,36px) 22px 0">
    <div style="border-radius:20px;border:1px solid ${BORDER};background:linear-gradient(180deg,rgba(30,30,38,0.96),rgba(14,14,18,0.96));box-shadow:0 40px 80px -50px rgba(200,255,61,0.35);overflow:hidden">
      <div style="height:170px;overflow:hidden">${img('photo-1478737270239-2f02b77fc618', 'Studio microphone in warm light', 700)}</div>
      <div style="padding:15px">
        <p style="margin:0;font-size:8.5px;font-weight:800;letter-spacing:0.14em;text-transform:uppercase;color:${NEON}">Now playing · E42</p>
        <p style="margin:7px 0 0;font-family:${DISPLAY};font-size:15px;line-height:1.3;color:${CREAM}">The quiet cost of always shipping</p>
        <div style="display:flex;align-items:flex-end;gap:3px;height:42px;margin-top:12px">${wave}</div>
        <div style="display:flex;align-items:center;gap:10px;margin-top:12px">
          <span style="display:grid;place-items:center;width:36px;height:36px;border-radius:999px;background:${NEON};color:${NIGHT};font-size:11px">▶</span>
          <div style="flex:1 1 auto">
            <div style="height:3px;border-radius:999px;background:rgba(245,242,234,0.16)"><div style="width:38%;height:3px;border-radius:999px;background:${NEON}"></div></div>
            <div style="display:flex;justify-content:space-between;margin-top:5px;font-size:8.5px;color:rgba(245,242,234,0.4)"><span>18:24</span><span>48:00</span></div>
          </div>
        </div>
      </div>
    </div>
  </div>
</section>

<section id="episodes" style="padding:clamp(28px,7vw,40px) 22px;background:${NIGHT}">
  <div style="display:flex;align-items:baseline;justify-content:space-between;gap:10px">
    <h2 style="margin:0;font-family:${DISPLAY};font-size:clamp(20px,6vw,25px);letter-spacing:-0.03em;color:${CREAM}">Recent episodes</h2>
    <a href="#" style="font-size:8.5px;font-weight:800;letter-spacing:0.12em;text-transform:uppercase;color:${NEON};text-decoration:none">Archive →</a>
  </div>
  <div style="margin-top:8px">${episodes}</div>
</section>

<section id="hosts" style="display:flex;flex-wrap:wrap;gap:14px;padding:6px 22px clamp(26px,7vw,36px);background:${NIGHT}">
  <div style="flex:1 1 150px;padding:16px;border-radius:16px;border:1px solid ${BORDER};background:rgba(255,255,255,0.03)">
    <div style="display:flex;align-items:center;gap:10px">
      ${avatar('photo-1506794778202-cad84cf45f1d', 'Sizwe Ndlovu', 40)}
      <div><p style="margin:0;font-size:12px;font-weight:700;color:${CREAM}">Sizwe Ndlovu</p><p style="margin:2px 0 0;font-size:9px;color:${MUTED}">Host · ex-product, Northwind</p></div>
    </div>
    <p style="margin:11px 0 0;font-size:11px;line-height:1.6;color:${MUTED}">Asks the second question everyone else skips.</p>
  </div>
  <div style="flex:1 1 150px;padding:16px;border-radius:16px;border:1px solid ${BORDER};background:rgba(255,255,255,0.03)">
    <div style="display:flex;align-items:center;gap:10px">
      ${avatar('photo-1534528741775-53994a69daeb', 'Maya Chen', 40)}
      <div><p style="margin:0;font-size:12px;font-weight:700;color:${CREAM}">Maya Chen</p><p style="margin:2px 0 0;font-size:9px;color:${MUTED}">Host · design lead, Lumen</p></div>
    </div>
    <p style="margin:11px 0 0;font-size:11px;line-height:1.6;color:${MUTED}">Keeps the room honest and the tangents useful.</p>
  </div>
</section>

<section style="padding:16px 22px;background:${NEON};color:${NIGHT}">
  <div style="display:flex;flex-wrap:wrap;gap:18px;align-items:center;justify-content:center;font-family:${DISPLAY};font-size:11px;font-weight:700;letter-spacing:0.06em">
    <span>Spotify</span><span>Apple Podcasts</span><span>YouTube</span><span>Overcast</span>
  </div>
</section>

<section id="listen" style="padding:clamp(26px,7vw,38px) 22px;background:${NIGHT};text-align:center">
  <h2 style="margin:0;font-family:${DISPLAY};font-size:clamp(21px,6vw,26px);letter-spacing:-0.035em;color:${CREAM}">One email, every other Tuesday.</h2>
  <p style="margin:8px auto 0;max-width:300px;font-size:11.5px;line-height:1.65;color:${MUTED}">Show notes, the links we promised and the occasional bonus tape.</p>
  <form style="display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin:18px auto 0;max-width:400px">
    <input type="email" placeholder="Email address" style="flex:1 1 180px;padding:12px 16px;border:1px solid ${BORDER};border-radius:999px;background:rgba(255,255,255,0.05);color:${CREAM};font-size:12px;font-family:${FONT}" />
    <button type="submit" style="padding:12px 22px;border:0;border-radius:999px;background:${NEON};color:${NIGHT};font-size:10px;font-weight:800;letter-spacing:0.12em;text-transform:uppercase;cursor:pointer">Subscribe</button>
  </form>
</section>

<footer style="padding:18px;background:#08080B;text-align:center;border-top:1px solid ${BORDER}">
  <p style="margin:0;font-size:9px;letter-spacing:0.1em;color:rgba(245,242,234,0.35)">CADENCE PODCAST · RECORDED IN CAPE TOWN · © 2026</p>
</footer>`,
  css: baseCss(NIGHT),
};

export default cadence;
