import { baseCss, DISPLAY, avatar, img } from './shared';

const SAND = '#FBF7F0';
const INK = '#12261F';
const GREEN = '#0F3D33';
const CLAY = '#D9542B';
const MUTED = '#5C6B62';

const destinations = [
  { photo: 'photo-1476514525535-07fb3b4ae5f1', name: 'Lake Como', country: 'Italy', price: '$180' },
  { photo: 'photo-1507525428034-b723cf961d3e', name: 'Zanzibar', country: 'Tanzania', price: '$145' },
  { photo: 'photo-1519681393784-d120267933ba', name: 'Chamonix', country: 'France', price: '$210' },
]
  .map(
    (place) => `
    <article style="flex:1 1 130px;min-width:0">
      <div style="position:relative;height:170px;border-radius:16px;overflow:hidden">
        ${img(place.photo, place.name, 600)}
        <span style="position:absolute;top:9px;right:9px;padding:4px 8px;border-radius:999px;background:rgba(251,247,240,0.92);font-size:9px;font-weight:800;color:${INK}">★ 4.9</span>
        <div style="position:absolute;left:0;right:0;bottom:0;padding:24px 11px 10px;background:linear-gradient(180deg,transparent,rgba(18,38,31,0.82));color:#fff">
          <p style="margin:0;font-family:${DISPLAY};font-size:13px;font-weight:700">${place.name}</p>
          <p style="margin:2px 0 0;font-size:9.5px;color:rgba(255,255,255,0.7)">${place.country} · from ${place.price}/night</p>
        </div>
      </div>
    </article>`
  )
  .join('');

const nomad = {
  id: 'nomad',
  name: 'Nomad',
  tagline: 'Travel app and stays',
  category: 'Travel',
  accent: CLAY,
  accentSoft: '#FBE7DD',
  preview: 'linear-gradient(135deg,#0F3D33 0%,#2F6B58 45%,#D9542B 125%)',
  html: `
<header style="display:flex;align-items:center;justify-content:space-between;gap:10px;padding:14px 18px;background:rgba(18,38,31,0.9);color:#fff">
  <div style="display:flex;align-items:center;gap:8px">
    <span style="display:grid;place-items:center;width:26px;height:26px;border-radius:8px;background:${CLAY};font-size:13px">✈</span>
    <strong style="font-family:${DISPLAY};font-size:15px;letter-spacing:-0.02em">Nomad</strong>
  </div>
  <nav style="display:inline-flex;gap:13px;font-size:11px;font-weight:600;color:rgba(255,255,255,0.72)">
    <a href="#" style="color:inherit;text-decoration:none">Stays</a>
    <a href="#" style="color:inherit;text-decoration:none">Trails</a>
    <a href="#" style="color:inherit;text-decoration:none">Journal</a>
  </nav>
</header>

<section style="position:relative;height:430px;overflow:hidden;background:#0B241E">
  ${img('photo-1506905925346-21bda4d32df4', 'Mountain lake at sunrise', 1200, 'position:absolute;inset:0;')}
  <div style="position:absolute;inset:0;background:linear-gradient(180deg,rgba(11,36,30,0.55) 0%,rgba(11,36,30,0.18) 34%,rgba(11,36,30,0.9) 100%)"></div>
  <div style="position:absolute;left:0;right:0;top:0;padding:clamp(24px,7vw,34px) 20px 0;color:#fff">
    <span style="display:inline-flex;align-items:center;gap:6px;padding:5px 11px;border-radius:999px;background:rgba(217,84,43,0.9);font-size:9px;font-weight:800;letter-spacing:0.12em;text-transform:uppercase">New · Off-grid collection</span>
    <h1 style="margin:14px 0 0;font-family:${DISPLAY};font-size:clamp(26px,8vw,36px);line-height:1.02;letter-spacing:-0.04em">Go where<br/>the map ends.</h1>
    <p style="margin:12px 0 0;max-width:300px;font-size:12.5px;line-height:1.65;color:rgba(255,255,255,0.78)">Hand-picked stays, hidden trails and local guides — planned in one app, offline when you need it.</p>
  </div>
  <div style="position:absolute;left:14px;right:14px;bottom:14px;padding:12px;border-radius:18px;background:rgba(251,247,240,0.97);box-shadow:0 24px 50px -30px rgba(0,0,0,0.7)">
    <div style="display:flex;flex-wrap:wrap;gap:8px">
      <div style="flex:1 1 100px;padding:7px 10px;border-radius:11px;border:1px solid #E7E0D3">
        <p style="margin:0;font-size:8px;font-weight:800;letter-spacing:0.1em;text-transform:uppercase;color:${MUTED}">Where</p>
        <p style="margin:2px 0 0;font-size:11.5px;font-weight:600;color:${INK}">Dolomites</p>
      </div>
      <div style="flex:1 1 80px;padding:7px 10px;border-radius:11px;border:1px solid #E7E0D3">
        <p style="margin:0;font-size:8px;font-weight:800;letter-spacing:0.1em;text-transform:uppercase;color:${MUTED}">When</p>
        <p style="margin:2px 0 0;font-size:11.5px;font-weight:600;color:${INK}">12–18 Dec</p>
      </div>
      <button type="button" style="flex:1 1 70px;padding:10px;border:0;border-radius:11px;background:${CLAY};color:#fff;font-size:11px;font-weight:800;cursor:pointer">Search</button>
    </div>
  </div>
</section>

<section style="padding:28px 18px 8px;background:${SAND}">
  <div style="display:flex;align-items:baseline;justify-content:space-between;gap:10px">
    <h2 style="margin:0;font-family:${DISPLAY};font-size:20px;letter-spacing:-0.03em;color:${INK}">Trending this month</h2>
    <a href="#" style="font-size:9.5px;font-weight:800;letter-spacing:0.1em;text-transform:uppercase;color:${CLAY};text-decoration:none">See all</a>
  </div>
  <p style="margin:6px 0 14px;font-size:11.5px;line-height:1.6;color:${MUTED}">Places our travellers rebook the most.</p>
  <div style="display:flex;flex-wrap:wrap;gap:10px">${destinations}</div>
</section>

<section style="margin:16px 18px 0;padding:22px 18px;border-radius:22px;background:${GREEN};color:#fff">
  <p style="margin:0;font-size:9.5px;font-weight:800;letter-spacing:0.18em;text-transform:uppercase;color:#F0B79F">In your pocket</p>
  <h2 style="margin:10px 0 0;font-family:${DISPLAY};font-size:clamp(20px,6vw,23px);line-height:1.15;letter-spacing:-0.03em">The whole trip,<br/>even off-grid.</h2>
  <div style="display:flex;flex-wrap:wrap;gap:16px;align-items:center;margin-top:18px">
    <div style="flex:0 0 118px;height:236px;border-radius:24px;border:6px solid #0A2A23;background:#0A2A23;overflow:hidden;position:relative;box-shadow:0 26px 50px -28px rgba(0,0,0,0.8)">
      ${img('photo-1507525428034-b723cf961d3e', 'App preview', 400, 'position:absolute;inset:0;')}
      <div style="position:absolute;inset:0;background:linear-gradient(180deg,rgba(10,42,35,0.05) 30%,rgba(10,42,35,0.9) 100%)"></div>
      <div style="position:absolute;left:8px;right:8px;bottom:8px;padding:9px;border-radius:12px;background:rgba(251,247,240,0.94);color:${INK}">
        <p style="margin:0;font-size:8px;font-weight:800;letter-spacing:0.1em;text-transform:uppercase;color:${CLAY}">Day 3</p>
        <p style="margin:3px 0 0;font-size:10px;font-weight:700">Sunrise hike · 6:10am</p>
        <p style="margin:2px 0 0;font-size:8.5px;color:${MUTED}">Offline map saved ✓</p>
      </div>
    </div>
    <div style="flex:1 1 150px">
      <div style="display:grid;gap:12px">
        <div><p style="margin:0;font-size:12px;font-weight:700">Offline maps &amp; guides</p><p style="margin:2px 0 0;font-size:10.5px;line-height:1.55;color:rgba(255,255,255,0.62)">Download a region before you fly. No roaming, no dead ends.</p></div>
        <div><p style="margin:0;font-size:12px;font-weight:700">Plan with your people</p><p style="margin:2px 0 0;font-size:10.5px;line-height:1.55;color:rgba(255,255,255,0.62)">One shared itinerary, split payments, no group-chat chaos.</p></div>
        <div><p style="margin:0;font-size:12px;font-weight:700">Local, not touristy</p><p style="margin:2px 0 0;font-size:10.5px;line-height:1.55;color:rgba(255,255,255,0.62)">Guides written by people who actually live there.</p></div>
      </div>
      <div style="display:flex;gap:7px;margin-top:16px">
        <span style="padding:9px 12px;border-radius:10px;background:rgba(255,255,255,0.1);border:1px solid rgba(255,255,255,0.16);font-size:9.5px;font-weight:700"> App Store</span>
        <span style="padding:9px 12px;border-radius:10px;background:rgba(255,255,255,0.1);border:1px solid rgba(255,255,255,0.16);font-size:9.5px;font-weight:700">▷ Google Play</span>
      </div>
    </div>
  </div>
</section>

<section style="display:flex;flex-wrap:wrap;gap:10px;padding:24px 18px 6px;background:${SAND}">
  <div style="flex:1 1 140px;padding:16px;border-radius:16px;background:#fff;border:1px solid #EDE5D7">
    <div style="display:flex;gap:2px;color:#E0A22B;font-size:10px">★★★★★</div>
    <p style="margin:9px 0 0;font-size:12px;line-height:1.6;color:${INK}">“We planned a nine-day trip in one evening. The offline maps saved us twice.”</p>
    <div style="display:flex;align-items:center;gap:8px;margin-top:12px">
      ${avatar('photo-1534528741775-53994a69daeb', 'Aisha', 28)}
      <span style="font-size:10px;font-weight:700;color:${INK}">Aisha K. · Cape Town</span>
    </div>
  </div>
  <div style="flex:1 1 140px;padding:16px;border-radius:16px;background:#fff;border:1px solid #EDE5D7">
    <div style="display:flex;gap:2px;color:#E0A22B;font-size:10px">★★★★★</div>
    <p style="margin:9px 0 0;font-size:12px;line-height:1.6;color:${INK}">“Finally an app that recommends the small places instead of the queues.”</p>
    <div style="display:flex;align-items:center;gap:8px;margin-top:12px">
      ${avatar('photo-1506794778202-cad84cf45f1d', 'Liam', 28)}
      <span style="font-size:10px;font-weight:700;color:${INK}">Liam D. · Dublin</span>
    </div>
  </div>
</section>

<section style="display:flex;flex-wrap:wrap;gap:14px;padding:20px 18px 28px;background:${SAND}">
  <div style="flex:1 1 100px;text-align:center"><p style="margin:0;font-family:${DISPLAY};font-size:clamp(20px,6vw,22px);color:${INK}">1.2M</p><p style="margin:3px 0 0;font-size:9px;letter-spacing:0.1em;text-transform:uppercase;color:${MUTED}">Travellers</p></div>
  <div style="flex:1 1 100px;text-align:center"><p style="margin:0;font-family:${DISPLAY};font-size:clamp(20px,6vw,22px);color:${INK}">84</p><p style="margin:3px 0 0;font-size:9px;letter-spacing:0.1em;text-transform:uppercase;color:${MUTED}">Countries</p></div>
  <div style="flex:1 1 100px;text-align:center"><p style="margin:0;font-family:${DISPLAY};font-size:clamp(20px,6vw,22px);color:${INK}">4.9</p><p style="margin:3px 0 0;font-size:9px;letter-spacing:0.1em;text-transform:uppercase;color:${MUTED}">App rating</p></div>
</section>

<section style="margin:0 18px 22px;padding:28px 20px;border-radius:22px;background:${CLAY};color:#fff;text-align:center">
  <h2 style="margin:0;font-family:${DISPLAY};font-size:clamp(20px,6vw,22px);letter-spacing:-0.03em">Your next trip starts tonight.</h2>
  <p style="margin:8px auto 0;max-width:280px;font-size:12px;line-height:1.6;color:rgba(255,255,255,0.85)">Free to plan. No card until you book a stay.</p>
  <a href="#" style="display:inline-block;margin-top:16px;padding:12px 24px;border-radius:999px;background:${SAND};color:${INK};font-size:12px;font-weight:800;text-decoration:none">Plan a trip</a>
</section>

<footer style="padding:20px 18px;background:${GREEN};text-align:center">
  <strong style="font-family:${DISPLAY};font-size:13px;color:#fff">Nomad</strong>
  <p style="margin:6px 0 0;font-size:10px;color:rgba(255,255,255,0.5)">Cape Town · Lisbon · © 2026 Nomad Travel Co.</p>
</footer>`,
  css: baseCss(SAND),
};

export default nomad;
