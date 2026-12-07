import { baseCss, FONT, SERIF, img } from './shared';

const BLUSH = '#FBF3F1';
const INK = '#3A2B2B';
const ROSE = '#C97B84';
const SAGE = '#7E9077';
const MUTED = '#7A6A68';
const LINE = '#EADCD8';

const collections = [
  { photo: 'photo-1490750967868-88aa4486c946', name: 'The Wild Bunch', note: 'Seasonal stems, wrapped in paper', price: 'from R380' },
  { photo: 'photo-1526047932273-341f2a7631f9', name: 'Table Garden', note: 'Low arrangements for long lunches', price: 'from R620' },
  { photo: 'photo-1519378058457-4c29a0a2efac', name: 'Bridal Study', note: 'Hand-tied, garden-grown', price: 'on enquiry' },
]
  .map(
    (item) => `
    <article style="flex:1 1 150px;min-width:0">
      <div style="height:200px;border-radius:120px 120px 12px 12px;overflow:hidden;background:#EFE2DE">${img(item.photo, item.name, 600)}</div>
      <h3 style="margin:12px 0 0;font-family:${SERIF};font-size:15px;font-weight:600;color:${INK}">${item.name}</h3>
      <p style="margin:3px 0 0;font-size:10.5px;line-height:1.5;color:${MUTED}">${item.note}</p>
      <p style="margin:5px 0 0;font-size:9px;font-weight:800;letter-spacing:0.12em;text-transform:uppercase;color:${ROSE}">${item.price}</p>
    </article>`
  )
  .join('');

const bloom = {
  id: 'bloom',
  name: 'Bloom',
  tagline: 'Florist & wedding studio',
  category: 'Weddings',
  accent: ROSE,
  accentSoft: '#F7E6E4',
  preview: 'linear-gradient(135deg,#3A2B2B 0%,#8C5F63 55%,#E7C9C4 130%)',
  html: `
<header style="display:flex;align-items:center;justify-content:space-between;gap:12px;padding:17px 20px;background:${BLUSH};border-bottom:1px solid ${LINE}">
  <strong style="font-family:${SERIF};font-size:15px;font-weight:500;letter-spacing:0.16em;color:${INK}">BLOOM &amp; BOUGH</strong>
  <nav style="display:inline-flex;gap:14px;font-size:9px;font-weight:700;letter-spacing:0.14em;text-transform:uppercase;color:${MUTED}">
    <a href="#collections" style="color:inherit;text-decoration:none">Flowers</a>
    <a href="#weddings" style="color:inherit;text-decoration:none">Weddings</a>
    <a href="#visit" style="color:inherit;text-decoration:none">Visit</a>
  </nav>
  <a href="#weddings" style="padding:9px 16px;border-radius:999px;border:1px solid ${ROSE};color:${ROSE};font-size:9px;font-weight:800;letter-spacing:0.12em;text-transform:uppercase;text-decoration:none;white-space:nowrap">Enquire</a>
</header>

<section style="display:flex;flex-wrap:wrap;gap:0;background:${BLUSH}">
  <div style="flex:1 1 260px;padding:clamp(32px,9vw,52px) 22px">
    <p style="margin:0;font-size:8.5px;font-weight:800;letter-spacing:0.24em;text-transform:uppercase;color:${ROSE}">Grown, cut and arranged in Cape Town</p>
    <h1 style="margin:15px 0 0;font-family:${SERIF};font-size:clamp(30px,9vw,44px);line-height:1.04;font-weight:500;letter-spacing:-0.015em;color:${INK}">Flowers for the<br/>days you’ll keep.</h1>
    <p style="margin:14px 0 0;max-width:320px;font-size:12.5px;line-height:1.75;color:${MUTED}">A small studio working with garden roses, wild stems and whatever the season is doing that week. Weddings, tables, doorsteps.</p>
    <div style="display:flex;flex-wrap:wrap;gap:9px;margin-top:22px">
      <a href="#collections" style="padding:13px 24px;border-radius:999px;background:${INK};color:${BLUSH};font-size:10px;font-weight:800;letter-spacing:0.1em;text-transform:uppercase;text-decoration:none">Order flowers</a>
      <a href="#weddings" style="padding:13px 24px;border-radius:999px;border:1px solid #DECBC6;color:${INK};font-size:10px;font-weight:800;letter-spacing:0.1em;text-transform:uppercase;text-decoration:none">Plan a wedding</a>
    </div>
    <p style="margin:22px 0 0;font-size:10px;line-height:1.7;color:${MUTED}">Same-day delivery in the City Bowl · order before 11:00</p>
  </div>
  <div style="flex:1 1 240px;min-height:360px;overflow:hidden">${img('photo-1487530811176-3780de880c2d', 'Garden roses arranged on a table', 900)}</div>
</section>

<section id="collections" style="padding:clamp(28px,7vw,40px) 20px;background:${BLUSH}">
  <div style="display:flex;align-items:baseline;justify-content:space-between;gap:10px">
    <h2 style="margin:0;font-family:${SERIF};font-size:clamp(21px,6vw,26px);font-weight:500;color:${INK}">This week at the studio</h2>
    <span style="font-size:8.5px;font-weight:800;letter-spacing:0.14em;text-transform:uppercase;color:${SAGE}">Seasonal</span>
  </div>
  <p style="margin:8px 0 18px;font-size:11.5px;line-height:1.65;color:${MUTED}">Everything is made to order — no two bunches leave looking the same.</p>
  <div style="display:flex;flex-wrap:wrap;gap:14px">${collections}</div>
</section>

<section id="weddings" style="display:flex;flex-wrap:wrap;gap:0;background:#F3E7E3;border-top:1px solid ${LINE};border-bottom:1px solid ${LINE}">
  <div style="flex:1 1 240px;min-height:300px;overflow:hidden">${img('photo-1519741497674-611481863552', 'Bridal bouquet of garden flowers', 800)}</div>
  <div style="flex:1 1 260px;padding:clamp(26px,7vw,38px) 22px">
    <p style="margin:0;font-size:8.5px;font-weight:800;letter-spacing:0.22em;text-transform:uppercase;color:${ROSE}">Weddings</p>
    <h2 style="margin:11px 0 0;font-family:${SERIF};font-size:clamp(21px,6vw,26px);line-height:1.16;font-weight:500;color:${INK}">One florist, from first sketch to last petal.</h2>
    <p style="margin:12px 0 0;font-size:11.5px;line-height:1.75;color:${MUTED}">We take twelve weddings a year. You get a mood board, a stem list, a site visit and a team that arrives early and leaves the room finished.</p>
    <div style="display:flex;flex-wrap:wrap;gap:18px;margin-top:20px">
      <div><p style="margin:0;font-family:${SERIF};font-size:20px;color:${INK}">12</p><p style="margin:2px 0 0;font-size:8px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;color:${MUTED}">A year</p></div>
      <div><p style="margin:0;font-family:${SERIF};font-size:20px;color:${INK}">6</p><p style="margin:2px 0 0;font-size:8px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;color:${MUTED}">Growers</p></div>
      <div><p style="margin:0;font-family:${SERIF};font-size:20px;color:${INK}">0</p><p style="margin:2px 0 0;font-size:8px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;color:${MUTED}">Imported foam</p></div>
    </div>
    <a href="#visit" style="display:inline-block;margin-top:20px;padding:12px 22px;border-radius:999px;background:${ROSE};color:#fff;font-size:10px;font-weight:800;letter-spacing:0.1em;text-transform:uppercase;text-decoration:none">Check your date</a>
  </div>
</section>

<section style="padding:clamp(26px,7vw,36px) 20px;background:${BLUSH}">
  <h2 style="margin:0;font-family:${SERIF};font-size:clamp(20px,6vw,25px);font-weight:500;color:${INK}">How it works</h2>
  <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin-top:16px">
    <article style="padding:16px;border-radius:14px;background:#fff;border:1px solid ${LINE}">
      <p style="margin:0;font-size:9px;font-weight:800;letter-spacing:0.14em;text-transform:uppercase;color:${ROSE}">01</p>
      <h3 style="margin:8px 0 0;font-family:${SERIF};font-size:14px;font-weight:600;color:${INK}">Tell us the feeling</h3>
      <p style="margin:5px 0 0;font-size:11px;line-height:1.6;color:${MUTED}">A few words, a Pinterest board, a fabric swatch — anything works.</p>
    </article>
    <article style="padding:16px;border-radius:14px;background:#fff;border:1px solid ${LINE}">
      <p style="margin:0;font-size:9px;font-weight:800;letter-spacing:0.14em;text-transform:uppercase;color:${ROSE}">02</p>
      <h3 style="margin:8px 0 0;font-family:${SERIF};font-size:14px;font-weight:600;color:${INK}">We sketch the stems</h3>
      <p style="margin:5px 0 0;font-size:11px;line-height:1.6;color:${MUTED}">A seasonal proposal with quantities, palette and honest pricing.</p>
    </article>
    <article style="padding:16px;border-radius:14px;background:#fff;border:1px solid ${LINE}">
      <p style="margin:0;font-size:9px;font-weight:800;letter-spacing:0.14em;text-transform:uppercase;color:${ROSE}">03</p>
      <h3 style="margin:8px 0 0;font-family:${SERIF};font-size:14px;font-weight:600;color:${INK}">The morning of</h3>
      <p style="margin:5px 0 0;font-size:11px;line-height:1.6;color:${MUTED}">We build on site, pin the last buttonhole and disappear.</p>
    </article>
  </div>
</section>

<section style="padding:clamp(26px,7vw,36px) 22px;background:#F3E7E3;text-align:center">
  <p style="margin:0 auto;max-width:420px;font-family:${SERIF};font-size:clamp(17px,5vw,21px);line-height:1.5;font-style:italic;color:${INK}">“Guests are still sending me photos of the table. It looked like the garden had walked inside.”</p>
  <p style="margin:12px 0 0;font-size:8.5px;font-weight:800;letter-spacing:0.18em;text-transform:uppercase;color:${MUTED}">Amy &amp; Tariq · Stellenbosch, 2026</p>
</section>

<section id="visit" style="padding:clamp(26px,7vw,38px) 20px;background:${INK};color:${BLUSH};text-align:center">
  <p style="margin:0;font-size:8.5px;font-weight:800;letter-spacing:0.22em;text-transform:uppercase;color:#E7B9B4">The studio list</p>
  <h2 style="margin:10px 0 0;font-family:${SERIF};font-size:clamp(21px,6vw,26px);font-weight:500">What’s blooming, every Friday.</h2>
  <p style="margin:8px auto 0;max-width:300px;font-size:11.5px;line-height:1.65;color:rgba(251,243,241,0.62)">Seasonal notes, workshop dates and first pick of the market.</p>
  <form style="display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin:18px auto 0;max-width:400px">
    <input type="email" placeholder="Email address" style="flex:1 1 180px;padding:12px 16px;border:1px solid rgba(251,243,241,0.22);border-radius:999px;background:rgba(255,255,255,0.06);color:${BLUSH};font-size:12px;font-family:${FONT}" />
    <button type="submit" style="padding:12px 22px;border:0;border-radius:999px;background:${ROSE};color:#fff;font-size:10px;font-weight:800;letter-spacing:0.12em;text-transform:uppercase;cursor:pointer">Join</button>
  </form>
  <p style="margin:16px 0 0;font-size:10px;line-height:1.8;color:rgba(251,243,241,0.45)">12 Kloof Nek Road, Tamboerskloof · Tue–Sat 09:00–16:00<br/>hello@bloomandbough.co.za</p>
</section>

<footer style="padding:18px;background:#2A1F1F;text-align:center">
  <p style="margin:0;font-size:9px;letter-spacing:0.1em;color:rgba(251,243,241,0.4)">BLOOM &amp; BOUGH · CAPE TOWN · © 2026</p>
</footer>`,
  css: baseCss(BLUSH),
};

export default bloom;
