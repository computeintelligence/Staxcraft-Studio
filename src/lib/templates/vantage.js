import { baseCss, FONT, DISPLAY, img, avatar } from './shared';

const BG = '#F6F5F1';
const INK = '#14201C';
const GREEN = '#1F4D3D';
const SAND = '#E9E3D6';
const MUTED = '#657069';

const listings = [
  { photo: 'photo-1600585154340-be6161a56a0c', name: 'Claremont Villa', meta: '5 bed · 4 bath · 420 m²', price: 'R8.4m', tag: 'New' },
  { photo: 'photo-1600607687939-ce8a6c25118c', name: 'Bree Loft', meta: '2 bed · 2 bath · 118 m²', price: 'R3.95m', tag: 'Open Sunday' },
  { photo: 'photo-1613490493576-7fde63acd811', name: 'Camps Bay House', meta: '6 bed · 5 bath · pool', price: 'R24m', tag: 'Exclusive' },
]
  .map(
    (listing) => `
    <article style="flex:1 1 160px;min-width:0;border-radius:14px;overflow:hidden;background:#fff;border:1px solid #E1DCD0">
      <div style="position:relative;height:170px;overflow:hidden">
        ${img(listing.photo, listing.name, 600)}
        <span style="position:absolute;top:9px;left:9px;padding:4px 8px;border-radius:999px;background:rgba(246,245,241,0.94);font-size:8px;font-weight:800;letter-spacing:0.08em;text-transform:uppercase;color:${INK}">${listing.tag}</span>
      </div>
      <div style="padding:12px">
        <div style="display:flex;align-items:baseline;justify-content:space-between;gap:8px">
          <p style="margin:0;font-family:${DISPLAY};font-size:13.5px;font-weight:600;color:${INK}">${listing.name}</p>
          <span style="font-size:11.5px;font-weight:800;color:${GREEN};white-space:nowrap">${listing.price}</span>
        </div>
        <p style="margin:4px 0 0;font-size:10px;color:${MUTED}">${listing.meta}</p>
        <p style="margin:9px 0 0;font-size:8.5px;font-weight:800;letter-spacing:0.1em;text-transform:uppercase;color:${GREEN}">View listing →</p>
      </div>
    </article>`
  )
  .join('');

const vantage = {
  id: 'vantage',
  name: 'Vantage',
  tagline: 'Property agency',
  category: 'Real estate',
  accent: GREEN,
  accentSoft: '#E3ECE7',
  preview: 'linear-gradient(135deg,#14201C 0%,#2F5A48 55%,#B9A67F 135%)',
  html: `
<header style="display:flex;align-items:center;justify-content:space-between;gap:12px;padding:16px 20px;background:${BG};border-bottom:1px solid #E1DCD0">
  <div style="display:flex;align-items:center;gap:8px">
    <span style="display:grid;place-items:center;width:27px;height:27px;border-radius:7px;background:${GREEN};color:#fff;font-size:12px">▲</span>
    <strong style="font-family:${DISPLAY};font-size:16px;letter-spacing:-0.02em;color:${INK}">Vantage</strong>
  </div>
  <nav style="display:inline-flex;gap:14px;font-size:10.5px;font-weight:600;color:${MUTED}">
    <a href="#listings" style="color:inherit;text-decoration:none">Buy</a>
    <a href="#areas" style="color:inherit;text-decoration:none">Areas</a>
    <a href="#sell" style="color:inherit;text-decoration:none">Sell</a>
  </nav>
  <a href="#sell" style="padding:9px 15px;border-radius:8px;background:${GREEN};color:#fff;font-size:10px;font-weight:800;text-decoration:none;white-space:nowrap">List your home</a>
</header>

<section style="position:relative;height:440px;overflow:hidden;background:#1B2A24">
  ${img('photo-1512917774080-9991f1c4c750', 'Modern Cape Town home at dusk', 1200, 'position:absolute;inset:0;')}
  <div style="position:absolute;inset:0;background:linear-gradient(180deg,rgba(20,32,28,0.6) 0%,rgba(20,32,28,0.2) 40%,rgba(20,32,28,0.9) 100%)"></div>
  <div style="position:absolute;left:0;right:0;top:0;padding:clamp(26px,7vw,40px) 22px;color:#fff">
    <p style="margin:0;font-size:8.5px;font-weight:800;letter-spacing:0.24em;text-transform:uppercase;color:#D8C9A6">Cape Town · Atlantic Seaboard · Southern Suburbs</p>
    <h1 style="margin:14px 0 0;font-family:${DISPLAY};font-size:clamp(28px,8vw,40px);line-height:1.04;letter-spacing:-0.04em">Find the address<br/>you’ll stay at.</h1>
    <p style="margin:12px 0 0;max-width:310px;font-size:12.5px;line-height:1.7;color:rgba(255,255,255,0.76)">A boutique agency with 240 active listings and one rule: we only take homes we’d live in.</p>
  </div>
  <form style="position:absolute;left:14px;right:14px;bottom:14px;display:flex;flex-wrap:wrap;gap:8px;padding:12px;border-radius:16px;background:rgba(246,245,241,0.97);box-shadow:0 24px 50px -30px rgba(0,0,0,0.6)">
    <select style="flex:1 1 110px;padding:10px 11px;border:1px solid #E1DCD0;border-radius:9px;background:#fff;color:${INK};font-size:11px;font-family:${FONT}">
      <option>Buying</option><option>Renting</option><option>Selling</option>
    </select>
    <input type="text" placeholder="Suburb or street" style="flex:1.4 1 130px;padding:10px 11px;border:1px solid #E1DCD0;border-radius:9px;background:#fff;color:${INK};font-size:11px;font-family:${FONT}" />
    <button type="submit" style="flex:0 0 auto;padding:10px 18px;border:0;border-radius:9px;background:${GREEN};color:#fff;font-size:10.5px;font-weight:800;cursor:pointer">Search</button>
  </form>
</section>

<section id="listings" style="padding:clamp(28px,7vw,40px) 20px;background:${BG}">
  <div style="display:flex;align-items:baseline;justify-content:space-between;gap:10px">
    <h2 style="margin:0;font-family:${DISPLAY};font-size:clamp(20px,6vw,25px);letter-spacing:-0.03em;color:${INK}">Featured this week</h2>
    <a href="#" style="font-size:8.5px;font-weight:800;letter-spacing:0.12em;text-transform:uppercase;color:${GREEN};text-decoration:none">All 240 →</a>
  </div>
  <p style="margin:7px 0 16px;font-size:11.5px;line-height:1.6;color:${MUTED}">Hand-picked by the agent who will walk you through them.</p>
  <div style="display:flex;flex-wrap:wrap;gap:12px">${listings}</div>
</section>

<section id="areas" style="padding:6px 20px clamp(26px,7vw,36px);background:${BG}">
  <h2 style="margin:0 0 14px;font-family:${DISPLAY};font-size:clamp(19px,5.5vw,24px);letter-spacing:-0.03em;color:${INK}">Where we work</h2>
  <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:8px">
    <a href="#" style="padding:16px;border-radius:12px;background:${SAND};text-decoration:none">
      <p style="margin:0;font-size:12px;font-weight:700;color:${INK}">Atlantic Seaboard</p>
      <p style="margin:3px 0 0;font-size:9.5px;color:${MUTED}">48 listings</p>
    </a>
    <a href="#" style="padding:16px;border-radius:12px;background:${SAND};text-decoration:none">
      <p style="margin:0;font-size:12px;font-weight:700;color:${INK}">Southern Suburbs</p>
      <p style="margin:3px 0 0;font-size:9.5px;color:${MUTED}">86 listings</p>
    </a>
    <a href="#" style="padding:16px;border-radius:12px;background:${SAND};text-decoration:none">
      <p style="margin:0;font-size:12px;font-weight:700;color:${INK}">City Bowl</p>
      <p style="margin:3px 0 0;font-size:9.5px;color:${MUTED}">63 listings</p>
    </a>
    <a href="#" style="padding:16px;border-radius:12px;background:${SAND};text-decoration:none">
      <p style="margin:0;font-size:12px;font-weight:700;color:${INK}">Winelands</p>
      <p style="margin:3px 0 0;font-size:9.5px;color:${MUTED}">43 listings</p>
    </a>
  </div>
</section>

<section style="display:flex;flex-wrap:wrap;gap:16px;align-items:center;padding:20px 20px 24px;background:${GREEN};color:#fff">
  <div style="display:flex;align-items:center;gap:10px;flex:1 1 220px">
    ${avatar('photo-1573496359142-b8d87734a5a2', 'Nadia Fourie', 44)}
    <div>
      <p style="margin:0;font-size:12px;font-weight:700">Nadia Fourie</p>
      <p style="margin:2px 0 0;font-size:9.5px;color:rgba(255,255,255,0.65)">Principal agent · 14 years in the City Bowl</p>
    </div>
  </div>
  <div style="display:flex;flex-wrap:wrap;gap:18px">
    <div><p style="margin:0;font-family:${DISPLAY};font-size:17px">R1.2b</p><p style="margin:2px 0 0;font-size:8px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;color:rgba(255,255,255,0.55)">Sold in 2025</p></div>
    <div><p style="margin:0;font-family:${DISPLAY};font-size:17px">21</p><p style="margin:2px 0 0;font-size:8px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;color:rgba(255,255,255,0.55)">Days to offer</p></div>
    <div><p style="margin:0;font-family:${DISPLAY};font-size:17px">98%</p><p style="margin:2px 0 0;font-size:8px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;color:rgba(255,255,255,0.55)">Asking price</p></div>
  </div>
</section>

<section id="sell" style="display:flex;flex-wrap:wrap;gap:16px;padding:clamp(26px,7vw,38px) 20px;background:${BG}">
  <div style="flex:1 1 210px">
    <p style="margin:0;font-size:8.5px;font-weight:800;letter-spacing:0.2em;text-transform:uppercase;color:${GREEN}">Selling</p>
    <h2 style="margin:11px 0 0;font-family:${DISPLAY};font-size:clamp(20px,6vw,25px);line-height:1.15;letter-spacing:-0.03em;color:${INK}">What’s your home actually worth?</h2>
    <p style="margin:12px 0 0;font-size:11.5px;line-height:1.7;color:${MUTED}">A real valuation from an agent who has sold on your street — not an automated estimate.</p>
    <p style="margin:16px 0 0;font-size:10.5px;line-height:1.8;color:${MUTED}">021 555 0177<br/>hello@vantage.property</p>
  </div>
  <form style="flex:1 1 240px;padding:18px;border-radius:14px;background:#fff;border:1px solid #E1DCD0">
    <label style="display:block;font-size:8px;font-weight:800;letter-spacing:0.14em;text-transform:uppercase;color:${MUTED}">Address</label>
    <input type="text" placeholder="Street and suburb" style="width:100%;margin:6px 0 12px;padding:11px 12px;border:1px solid #E1DCD0;border-radius:8px;background:${BG};color:${INK};font-size:12px;font-family:${FONT}" />
    <label style="display:block;font-size:8px;font-weight:800;letter-spacing:0.14em;text-transform:uppercase;color:${MUTED}">Email</label>
    <input type="email" placeholder="you@email.com" style="width:100%;margin:6px 0 12px;padding:11px 12px;border:1px solid #E1DCD0;border-radius:8px;background:${BG};color:${INK};font-size:12px;font-family:${FONT}" />
    <label style="display:block;font-size:8px;font-weight:800;letter-spacing:0.14em;text-transform:uppercase;color:${MUTED}">Anything we should know?</label>
    <textarea rows="2" placeholder="Bedrooms, timeline…" style="width:100%;margin:6px 0 0;padding:11px 12px;border:1px solid #E1DCD0;border-radius:8px;background:${BG};color:${INK};font-size:12px;font-family:${FONT};resize:vertical"></textarea>
    <button type="submit" style="width:100%;margin-top:13px;padding:12px;border:0;border-radius:8px;background:${GREEN};color:#fff;font-size:10.5px;font-weight:800;cursor:pointer">Request a valuation</button>
  </form>
</section>

<footer style="padding:20px;background:${INK};text-align:center">
  <strong style="font-family:${DISPLAY};font-size:12px;color:#fff">Vantage Property Co.</strong>
  <p style="margin:6px 0 0;font-size:9px;letter-spacing:0.08em;color:rgba(255,255,255,0.4)">Cape Town · PPRA registered · © 2026</p>
</footer>`,
  css: baseCss(BG),
};

export default vantage;
