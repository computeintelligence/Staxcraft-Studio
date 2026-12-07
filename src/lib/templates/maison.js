import { baseCss, FONT, SERIF, img } from './shared';

const CREAM = '#F7F2EA';
const INK = '#17130F';
const GOLD = '#A8823F';
const MUTED = '#6F6558';

const products = [
  { photo: 'photo-1523275335684-37898b6baf30', name: 'The Meridian Watch', price: '$480', note: 'Steel · 38mm' },
  { photo: 'photo-1505740420928-5e560c06d30e', name: 'Noir Headphones', price: '$320', note: 'Leather · Wireless' },
  { photo: 'photo-1542291026-7eec264c27ff', name: 'Atelier Sneaker', price: '$210', note: 'Suede · Unisex' },
  { photo: 'photo-1522335789203-aabd1fc54bc9', name: 'Ritual Serum', price: '$86', note: 'Botanical · 50ml' },
]
  .map(
    (product) => `
    <article style="flex:1 1 140px;min-width:0">
      <div style="position:relative;height:200px;border-radius:14px;overflow:hidden;background:#EDE5D8">
        ${img(product.photo, product.name, 600)}
        <span style="position:absolute;top:8px;left:8px;padding:4px 8px;border-radius:999px;background:rgba(247,242,234,0.92);font-size:8px;font-weight:800;letter-spacing:0.1em;text-transform:uppercase;color:${INK}">New</span>
      </div>
      <h3 style="margin:11px 0 0;font-family:${SERIF};font-size:14.5px;font-weight:500;color:${INK}">${product.name}</h3>
      <p style="margin:3px 0 0;font-size:10.5px;letter-spacing:0.04em;color:${MUTED}">${product.note}</p>
      <div style="display:flex;align-items:center;justify-content:space-between;margin-top:7px">
        <span style="font-size:12.5px;font-weight:600;color:${INK}">${product.price}</span>
        <span style="font-size:9.5px;font-weight:800;letter-spacing:0.1em;text-transform:uppercase;color:${GOLD};border-bottom:1px solid ${GOLD};padding-bottom:1px">Add</span>
      </div>
    </article>`
  )
  .join('');

const maison = {
  id: 'maison',
  name: 'Maison',
  tagline: 'Luxury fashion house',
  category: 'Commerce',
  accent: GOLD,
  accentSoft: '#F1E7D6',
  preview: 'linear-gradient(135deg,#17130F 0%,#3A2E24 48%,#C8A97A 120%)',
  html: `
<div style="padding:9px 16px;background:${INK};color:${CREAM};text-align:center;font-size:9px;font-weight:600;letter-spacing:0.2em;text-transform:uppercase">Complimentary shipping over $200 · Returns within 30 days</div>
<header style="display:flex;align-items:center;justify-content:space-between;gap:10px;padding:16px 18px;background:${CREAM};border-bottom:1px solid #E4DACA">
  <nav style="display:inline-flex;gap:13px;font-size:11px;font-weight:600;letter-spacing:0.1em;text-transform:uppercase;color:${INK}">
    <a href="#" style="color:inherit;text-decoration:none">Shop</a>
    <a href="#" style="color:inherit;text-decoration:none">Journal</a>
  </nav>
  <strong style="font-family:${SERIF};font-size:19px;font-weight:500;letter-spacing:0.26em;color:${INK}">MAISON</strong>
  <div style="display:inline-flex;gap:12px;font-size:10.5px;font-weight:600;letter-spacing:0.08em;text-transform:uppercase;color:${INK}">
    <a href="#" style="color:inherit;text-decoration:none">Search</a>
    <a href="#" style="color:inherit;text-decoration:none">Bag (2)</a>
  </div>
</header>

<section style="position:relative;height:450px;overflow:hidden;background:#221C17">
  ${img('photo-1490481651871-ab68de25d43d', 'Model wearing the winter edit', 1200, 'position:absolute;inset:0;')}
  <div style="position:absolute;inset:0;background:linear-gradient(180deg,rgba(23,19,15,0.2) 0%,rgba(23,19,15,0.02) 32%,rgba(23,19,15,0.82) 100%)"></div>
  <div style="position:absolute;left:0;right:0;bottom:0;padding:26px 20px;color:${CREAM}">
    <p style="margin:0;font-size:9.5px;font-weight:700;letter-spacing:0.24em;text-transform:uppercase;color:#E7D3AE">The winter edit · 2026</p>
    <h1 style="margin:12px 0 0;font-family:${SERIF};font-size:clamp(26px,8vw,38px);line-height:1.04;font-weight:500;letter-spacing:-0.01em">Quiet luxury,<br/>made to outlast.</h1>
    <p style="margin:12px 0 0;max-width:300px;font-size:12.5px;line-height:1.7;color:rgba(247,242,234,0.78)">Slow-made cashmere, brushed leather and tailoring cut by hand in our Lisbon atelier.</p>
    <a href="#" style="display:inline-block;margin-top:20px;padding:13px 26px;border-radius:2px;background:${CREAM};color:${INK};font-size:11px;font-weight:800;letter-spacing:0.14em;text-transform:uppercase;text-decoration:none">Shop the collection</a>
  </div>
</section>

<section style="padding:26px 18px 6px;background:${CREAM}">
  <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(110px,1fr));gap:8px">
    <a href="#" style="position:relative;height:150px;border-radius:12px;overflow:hidden;text-decoration:none">
      ${img('photo-1483985988355-763728e1935b', 'Womenswear', 500)}
      <span style="position:absolute;left:0;right:0;bottom:0;padding:22px 10px 10px;background:linear-gradient(180deg,transparent,rgba(23,19,15,0.75));font-family:${SERIF};font-size:13px;color:#fff">Womenswear</span>
    </a>
    <a href="#" style="position:relative;height:150px;border-radius:12px;overflow:hidden;text-decoration:none">
      ${img('photo-1469334031218-e382a71b716b', 'Menswear', 500)}
      <span style="position:absolute;left:0;right:0;bottom:0;padding:22px 10px 10px;background:linear-gradient(180deg,transparent,rgba(23,19,15,0.75));font-family:${SERIF};font-size:13px;color:#fff">Menswear</span>
    </a>
    <a href="#" style="position:relative;height:150px;border-radius:12px;overflow:hidden;text-decoration:none">
      ${img('photo-1487222477894-8943e31ef7b2', 'Accessories', 500)}
      <span style="position:absolute;left:0;right:0;bottom:0;padding:22px 10px 10px;background:linear-gradient(180deg,transparent,rgba(23,19,15,0.75));font-family:${SERIF};font-size:13px;color:#fff">Accessories</span>
    </a>
  </div>
</section>

<section style="padding:28px 18px 10px;background:${CREAM}">
  <div style="display:flex;align-items:baseline;justify-content:space-between;gap:10px">
    <h2 style="margin:0;font-family:${SERIF};font-size:clamp(20px,6vw,23px);font-weight:500;letter-spacing:-0.01em;color:${INK}">Most wanted</h2>
    <a href="#" style="font-size:9.5px;font-weight:800;letter-spacing:0.12em;text-transform:uppercase;color:${GOLD};text-decoration:none">View all</a>
  </div>
  <p style="margin:6px 0 16px;font-size:11.5px;line-height:1.6;color:${MUTED}">Pieces our clients keep coming back for.</p>
  <div style="display:flex;flex-wrap:wrap;gap:12px">${products}</div>
</section>

<section style="margin:18px;border-radius:18px;overflow:hidden;background:${INK};color:${CREAM}">
  <div style="height:210px;overflow:hidden">${img('photo-1539109136881-3be0616acf4b', 'Atelier lookbook', 900)}</div>
  <div style="padding:22px 20px 24px">
    <p style="margin:0;font-size:9.5px;font-weight:700;letter-spacing:0.22em;text-transform:uppercase;color:#E7D3AE">Atelier notes</p>
    <h2 style="margin:10px 0 0;font-family:${SERIF};font-size:clamp(20px,6vw,24px);line-height:1.16;font-weight:500">One seam, thirty-eight minutes.</h2>
    <p style="margin:10px 0 0;font-size:12.5px;line-height:1.7;color:rgba(247,242,234,0.7)">Inside the Lisbon workshop where every jacket is finished by a single pair of hands — and signed on the inside pocket.</p>
    <a href="#" style="display:inline-flex;align-items:center;gap:6px;margin-top:16px;font-size:10px;font-weight:800;letter-spacing:0.14em;text-transform:uppercase;color:#E7D3AE;text-decoration:none">Read the journal →</a>
  </div>
</section>

<section style="display:flex;flex-wrap:wrap;gap:14px;padding:8px 20px 26px;background:${CREAM}">
  <div style="flex:1 1 100px"><p style="margin:0;font-size:10px;font-weight:800;letter-spacing:0.1em;text-transform:uppercase;color:${INK}">Free returns</p><p style="margin:4px 0 0;font-size:10.5px;line-height:1.5;color:${MUTED}">30 days, no questions.</p></div>
  <div style="flex:1 1 100px"><p style="margin:0;font-size:10px;font-weight:800;letter-spacing:0.1em;text-transform:uppercase;color:${INK}">Made in Europe</p><p style="margin:4px 0 0;font-size:10.5px;line-height:1.5;color:${MUTED}">Family-run ateliers.</p></div>
  <div style="flex:1 1 100px"><p style="margin:0;font-size:10px;font-weight:800;letter-spacing:0.1em;text-transform:uppercase;color:${INK}">Carbon neutral</p><p style="margin:4px 0 0;font-size:10.5px;line-height:1.5;color:${MUTED}">Offset on every order.</p></div>
</section>

<section style="padding:clamp(21px,7vw,30px) 20px;background:${INK};color:${CREAM};text-align:center">
  <p style="margin:0;font-size:9.5px;font-weight:700;letter-spacing:0.22em;text-transform:uppercase;color:#E7D3AE">The private list</p>
  <h2 style="margin:10px 0 0;font-family:${SERIF};font-size:clamp(20px,6vw,23px);font-weight:500">First look, first pick.</h2>
  <p style="margin:8px auto 0;max-width:290px;font-size:12px;line-height:1.65;color:rgba(247,242,234,0.62)">Seasonal previews and atelier invitations, once a month.</p>
  <form style="display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin:18px auto 0;max-width:380px">
    <input type="email" placeholder="Email address" style="flex:1 1 180px;padding:12px 14px;border:1px solid rgba(247,242,234,0.24);border-radius:2px;background:rgba(255,255,255,0.05);color:#fff;font-size:12px;font-family:${FONT}" />
    <button type="submit" style="padding:12px 20px;border:0;border-radius:2px;background:${CREAM};color:${INK};font-size:10px;font-weight:800;letter-spacing:0.14em;text-transform:uppercase;cursor:pointer">Join</button>
  </form>
</section>

<footer style="padding:22px 18px;background:${CREAM};text-align:center;border-top:1px solid #E4DACA">
  <strong style="font-family:${SERIF};font-size:14px;font-weight:500;letter-spacing:0.24em;color:${INK}">MAISON</strong>
  <p style="margin:7px 0 0;font-size:10px;letter-spacing:0.06em;color:${MUTED}">Lisbon · Paris · Copenhagen · © 2026 Maison Atelier</p>
</footer>`,
  css: baseCss(CREAM),
};

export default maison;
