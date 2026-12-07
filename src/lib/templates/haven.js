import { baseCss, FONT, SERIF, img } from './shared';

const SAND = '#F4EFE7';
const INK = '#2B2B26';
const SEA = '#3E6B6B';
const GOLD = '#A98A57';
const MUTED = '#6F6C63';
const LINE = '#E2DACB';

const rooms = [
  { photo: 'photo-1611892440504-42a792e24d32', name: 'The Garden Room', note: 'Queen bed · courtyard · 28 m²', price: 'R2,450' },
  { photo: 'photo-1582719478250-c89cae4dc85b', name: 'The Sea Suite', note: 'King bed · balcony · 46 m²', price: 'R3,900' },
  { photo: 'photo-1566073771259-6a8506099945', name: 'The Loft', note: 'Two bedrooms · terrace · 62 m²', price: 'R5,200' },
]
  .map(
    (room) => `
    <article style="flex:1 1 160px;min-width:0">
      <div style="height:190px;border-radius:12px;overflow:hidden;background:#E4DBCB">${img(room.photo, room.name, 700)}</div>
      <div style="display:flex;align-items:baseline;justify-content:space-between;gap:8px;margin-top:10px">
        <h3 style="margin:0;font-family:${SERIF};font-size:15px;font-weight:600;color:${INK}">${room.name}</h3>
        <span style="font-size:10.5px;font-weight:700;color:${SEA};white-space:nowrap">${room.price}</span>
      </div>
      <p style="margin:3px 0 0;font-size:10px;color:${MUTED}">${room.note} · per night</p>
    </article>`
  )
  .join('');

const haven = {
  id: 'haven',
  name: 'Haven',
  tagline: 'Boutique hotel',
  category: 'Hospitality',
  accent: SEA,
  accentSoft: '#E3EDEA',
  preview: 'linear-gradient(135deg,#2B2B26 0%,#4E6B63 55%,#D9C7A6 135%)',
  html: `
<header style="display:flex;align-items:center;justify-content:space-between;gap:12px;padding:17px 20px;background:${SAND};border-bottom:1px solid ${LINE}">
  <strong style="font-family:${SERIF};font-size:17px;font-weight:500;letter-spacing:0.22em;color:${INK}">HAVEN</strong>
  <nav style="display:inline-flex;gap:14px;font-size:9px;font-weight:700;letter-spacing:0.14em;text-transform:uppercase;color:${MUTED}">
    <a href="#rooms" style="color:inherit;text-decoration:none">Rooms</a>
    <a href="#dining" style="color:inherit;text-decoration:none">Dining</a>
    <a href="#book" style="color:inherit;text-decoration:none">Explore</a>
  </nav>
  <a href="#book" style="padding:9px 16px;border-radius:2px;background:${SEA};color:#fff;font-size:9px;font-weight:800;letter-spacing:0.12em;text-transform:uppercase;text-decoration:none;white-space:nowrap">Book a stay</a>
</header>

<section style="position:relative;height:480px;overflow:hidden;background:#3A423C">
  ${img('photo-1571896349842-33c89424de2d', 'Hotel terrace overlooking the sea', 1200, 'position:absolute;inset:0;')}
  <div style="position:absolute;inset:0;background:linear-gradient(180deg,rgba(43,43,38,0.42) 0%,rgba(43,43,38,0.08) 38%,rgba(43,43,38,0.88) 100%)"></div>
  <div style="position:absolute;left:0;right:0;bottom:0;padding:28px 22px 96px">
    <p style="margin:0;font-size:8.5px;font-weight:800;letter-spacing:0.24em;text-transform:uppercase;color:#E8D5AE">Paternoster · West Coast · 14 rooms</p>
    <h1 style="margin:14px 0 0;font-family:${SERIF};font-size:clamp(29px,8vw,44px);line-height:1.04;font-weight:500;letter-spacing:-0.01em;color:#fff">Slow mornings<br/>by the sea.</h1>
    <p style="margin:12px 0 0;max-width:300px;font-size:12.5px;line-height:1.7;color:rgba(255,255,255,0.78)">Whitewashed rooms, linen sheets and a kitchen that cooks whatever the boats brought in.</p>
  </div>
  <form style="position:absolute;left:14px;right:14px;bottom:14px;display:flex;flex-wrap:wrap;gap:8px;padding:12px;border-radius:12px;background:rgba(244,239,231,0.97);box-shadow:0 24px 50px -30px rgba(0,0,0,0.6)">
    <input type="date" style="flex:1 1 110px;padding:10px 11px;border:1px solid #DCD3C3;border-radius:7px;background:#fff;color:${INK};font-size:11px;font-family:${FONT}" />
    <input type="date" style="flex:1 1 110px;padding:10px 11px;border:1px solid #DCD3C3;border-radius:7px;background:#fff;color:${INK};font-size:11px;font-family:${FONT}" />
    <select style="flex:0 1 90px;padding:10px 9px;border:1px solid #DCD3C3;border-radius:7px;background:#fff;color:${INK};font-size:11px;font-family:${FONT}">
      <option>2 guests</option><option>3 guests</option><option>4 guests</option>
    </select>
    <button type="submit" style="flex:0 0 auto;padding:10px 18px;border:0;border-radius:7px;background:${SEA};color:#fff;font-size:10px;font-weight:800;letter-spacing:0.08em;text-transform:uppercase;cursor:pointer">Check dates</button>
  </form>
</section>

<section style="display:flex;flex-wrap:wrap;gap:14px;padding:20px 22px;background:${SAND};border-bottom:1px solid ${LINE}">
  <div style="flex:1 1 130px"><p style="margin:0;font-size:9px;font-weight:800;letter-spacing:0.1em;text-transform:uppercase;color:${SEA}">Breakfast included</p><p style="margin:4px 0 0;font-size:10.5px;line-height:1.55;color:${MUTED}">Farm bread, fruit and proper coffee until 10:30.</p></div>
  <div style="flex:1 1 130px"><p style="margin:0;font-size:9px;font-weight:800;letter-spacing:0.1em;text-transform:uppercase;color:${SEA}">Two-minute walk</p><p style="margin:4px 0 0;font-size:10.5px;line-height:1.55;color:${MUTED}">The beach path starts at the back gate.</p></div>
  <div style="flex:1 1 130px"><p style="margin:0;font-size:9px;font-weight:800;letter-spacing:0.1em;text-transform:uppercase;color:${SEA}">No televisions</p><p style="margin:4px 0 0;font-size:10.5px;line-height:1.55;color:${MUTED}">Books, board games and a very good record player.</p></div>
</section>

<section id="rooms" style="padding:clamp(28px,7vw,40px) 20px;background:${SAND}">
  <div style="display:flex;align-items:baseline;justify-content:space-between;gap:10px">
    <h2 style="margin:0;font-family:${SERIF};font-size:clamp(21px,6vw,26px);font-weight:500;color:${INK}">The rooms</h2>
    <span style="font-size:8.5px;font-weight:800;letter-spacing:0.14em;text-transform:uppercase;color:${GOLD}">14 in total</span>
  </div>
  <p style="margin:8px 0 16px;font-size:11.5px;line-height:1.65;color:${MUTED}">All linen, no clutter. Rates include breakfast and the honesty bar is, well, honest.</p>
  <div style="display:flex;flex-wrap:wrap;gap:14px">${rooms}</div>
</section>

<section style="display:flex;flex-wrap:wrap;gap:0;background:#EAE3D6;border-top:1px solid ${LINE};border-bottom:1px solid ${LINE}">
  <div style="flex:1 1 240px;min-height:280px;overflow:hidden">${img('photo-1414235077428-338989a2e8c0', 'Dinner service at the hotel', 800)}</div>
  <div id="dining" style="flex:1 1 250px;padding:clamp(24px,7vw,36px) 22px">
    <p style="margin:0;font-size:8.5px;font-weight:800;letter-spacing:0.2em;text-transform:uppercase;color:${SEA}">The kitchen</p>
    <h2 style="margin:11px 0 0;font-family:${SERIF};font-size:clamp(21px,6vw,26px);line-height:1.16;font-weight:500;color:${INK}">Whatever the boats brought in.</h2>
    <p style="margin:12px 0 0;font-size:11.5px;line-height:1.75;color:${MUTED}">One menu, written at four o’clock, served at seven. Six courses of West Coast seafood and garden vegetables, with a short wine list from the Swartland.</p>
    <div style="display:flex;flex-wrap:wrap;gap:18px;margin-top:20px">
      <div><p style="margin:0;font-family:${SERIF};font-size:20px;color:${INK}">6</p><p style="margin:2px 0 0;font-size:8px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;color:${MUTED}">Courses</p></div>
      <div><p style="margin:0;font-family:${SERIF};font-size:20px;color:${INK}">7pm</p><p style="margin:2px 0 0;font-size:8px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;color:${MUTED}">One seating</p></div>
      <div><p style="margin:0;font-family:${SERIF};font-size:20px;color:${INK}">R680</p><p style="margin:2px 0 0;font-size:8px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;color:${MUTED}">Per person</p></div>
    </div>
  </div>
</section>

<section style="padding:clamp(26px,7vw,36px) 22px;background:${SAND};text-align:center">
  <p style="margin:0 auto;max-width:420px;font-family:${SERIF};font-size:clamp(17px,5vw,21px);line-height:1.5;font-style:italic;color:${INK}">“We came for two nights and stayed five. The kind of quiet you can’t book anywhere else.”</p>
  <p style="margin:12px 0 0;font-size:8.5px;font-weight:800;letter-spacing:0.18em;text-transform:uppercase;color:${MUTED}">Guests from Cape Town · March 2026</p>
</section>

<section id="book" style="display:flex;flex-wrap:wrap;gap:16px;padding:clamp(26px,7vw,38px) 20px;background:${SEA};color:#fff">
  <div style="flex:1 1 210px">
    <p style="margin:0;font-size:8.5px;font-weight:800;letter-spacing:0.2em;text-transform:uppercase;color:#D9E7E2">Reservations</p>
    <h2 style="margin:11px 0 0;font-family:${SERIF};font-size:clamp(21px,6vw,26px);line-height:1.14;font-weight:500">Two nights minimum, three is better.</h2>
    <p style="margin:12px 0 0;font-size:11.5px;line-height:1.75;color:rgba(255,255,255,0.72)">Rates from R2,450 including breakfast. Closed June and July for the winter.</p>
    <p style="margin:16px 0 0;font-size:10.5px;line-height:1.85;color:rgba(255,255,255,0.55)">12 Strandloper Street, Paternoster<br/>+27 22 555 0119<br/>stay@havenhotel.co.za</p>
  </div>
  <form style="flex:1 1 250px;padding:18px;border-radius:12px;background:rgba(255,255,255,0.1);border:1px solid rgba(255,255,255,0.2)">
    <label style="display:block;font-size:8px;font-weight:800;letter-spacing:0.14em;text-transform:uppercase;color:rgba(255,255,255,0.6)">Name</label>
    <input type="text" placeholder="Your name" style="width:100%;margin:6px 0 12px;padding:11px 12px;border:1px solid rgba(255,255,255,0.24);border-radius:7px;background:rgba(255,255,255,0.1);color:#fff;font-size:12px;font-family:${FONT}" />
    <label style="display:block;font-size:8px;font-weight:800;letter-spacing:0.14em;text-transform:uppercase;color:rgba(255,255,255,0.6)">Email</label>
    <input type="email" placeholder="you@email.com" style="width:100%;margin:6px 0 12px;padding:11px 12px;border:1px solid rgba(255,255,255,0.24);border-radius:7px;background:rgba(255,255,255,0.1);color:#fff;font-size:12px;font-family:${FONT}" />
    <label style="display:block;font-size:8px;font-weight:800;letter-spacing:0.14em;text-transform:uppercase;color:rgba(255,255,255,0.6)">Anything special?</label>
    <textarea rows="2" placeholder="Anniversary, dietary needs…" style="width:100%;margin:6px 0 0;padding:11px 12px;border:1px solid rgba(255,255,255,0.24);border-radius:7px;background:rgba(255,255,255,0.1);color:#fff;font-size:12px;font-family:${FONT};resize:vertical"></textarea>
    <button type="submit" style="width:100%;margin-top:13px;padding:12px;border:0;border-radius:7px;background:${SAND};color:${INK};font-size:10px;font-weight:800;letter-spacing:0.12em;text-transform:uppercase;cursor:pointer">Request a stay</button>
  </form>
</section>

<footer style="padding:20px;background:${INK};text-align:center">
  <strong style="font-family:${SERIF};font-size:12px;letter-spacing:0.2em;color:#fff">HAVEN</strong>
  <p style="margin:7px 0 0;font-size:9px;letter-spacing:0.08em;color:rgba(255,255,255,0.4)">Paternoster · West Coast · © 2026</p>
</footer>`,
  css: baseCss(SAND),
};

export default haven;
