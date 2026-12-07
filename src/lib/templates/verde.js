import { baseCss, FONT, SERIF, avatar, img } from './shared';

const CREAM = '#F5F7F0';
const INK = '#26332A';
const GREEN = '#4A6B4F';
const LIME = '#DDE8C8';
const MUTED = '#66746A';
const LINE = '#E0E5D7';

const products = [
  { photo: 'photo-1556228720-195a672e8a03', name: 'Daily Cleanser', note: 'Oat milk · 150ml', price: 'R320' },
  { photo: 'photo-1571781926291-c477ebfd024b', name: 'Barrier Serum', note: 'Squalane · 30ml', price: 'R480' },
  { photo: 'photo-1608248543803-ba4f8c70ae0b', name: 'Night Balm', note: 'Bakuchiol · 50ml', price: 'R420' },
]
  .map(
    (product) => `
    <article style="flex:1 1 140px;min-width:0;padding:10px;border-radius:14px;background:#FBFCF7;border:1px solid ${LINE}">
      <div style="height:170px;border-radius:10px;overflow:hidden;background:#E8EDDE">${img(product.photo, product.name, 600)}</div>
      <h3 style="margin:11px 0 0;font-family:${SERIF};font-size:14px;font-weight:600;color:${INK}">${product.name}</h3>
      <p style="margin:3px 0 0;font-size:10px;color:${MUTED}">${product.note}</p>
      <div style="display:flex;align-items:center;justify-content:space-between;margin-top:7px">
        <span style="font-size:11.5px;font-weight:700;color:${GREEN}">${product.price}</span>
        <span style="font-size:8.5px;font-weight:800;letter-spacing:0.1em;text-transform:uppercase;color:${GREEN}">Add →</span>
      </div>
    </article>`
  )
  .join('');

const verde = {
  id: 'verde',
  name: 'Verde',
  tagline: 'Botanical skincare',
  category: 'Beauty',
  accent: GREEN,
  accentSoft: '#E7EEDA',
  preview: 'linear-gradient(135deg,#26332A 0%,#4A6B4F 55%,#DDE8C8 140%)',
  html: `
<header style="display:flex;align-items:center;justify-content:space-between;gap:12px;padding:17px 20px;background:${CREAM};border-bottom:1px solid ${LINE}">
  <strong style="font-family:${SERIF};font-size:16px;font-weight:600;letter-spacing:0.22em;color:${INK}">VERDE</strong>
  <nav style="display:inline-flex;gap:14px;font-size:9px;font-weight:700;letter-spacing:0.14em;text-transform:uppercase;color:${MUTED}">
    <a href="#ritual" style="color:inherit;text-decoration:none">Ritual</a>
    <a href="#shop" style="color:inherit;text-decoration:none">Shop</a>
    <a href="#about" style="color:inherit;text-decoration:none">About</a>
  </nav>
  <a href="#shop" style="padding:9px 16px;border-radius:999px;border:1px solid ${GREEN};color:${GREEN};font-size:9px;font-weight:800;letter-spacing:0.12em;text-transform:uppercase;text-decoration:none;white-space:nowrap">Shop</a>
</header>

<section style="display:flex;flex-wrap:wrap;gap:0;background:${CREAM}">
  <div style="flex:1 1 250px;padding:clamp(30px,8vw,46px) 22px">
    <p style="margin:0;font-size:8.5px;font-weight:800;letter-spacing:0.24em;text-transform:uppercase;color:${GREEN}">Grown in the Cape · made in small batches</p>
    <h1 style="margin:15px 0 0;font-family:${SERIF};font-size:clamp(30px,9vw,42px);line-height:1.04;font-weight:500;letter-spacing:-0.015em;color:${INK}">Skin, kept<br/>simple.</h1>
    <p style="margin:14px 0 0;max-width:310px;font-size:12.5px;line-height:1.75;color:${MUTED}">Three products, one honest routine. Botanical actives at strengths your barrier can actually tolerate.</p>
    <div style="display:flex;flex-wrap:wrap;gap:9px;margin-top:22px">
      <a href="#shop" style="padding:13px 24px;border-radius:999px;background:${GREEN};color:#fff;font-size:10px;font-weight:800;letter-spacing:0.1em;text-transform:uppercase;text-decoration:none">Shop the ritual</a>
      <a href="#ritual" style="padding:13px 24px;border-radius:999px;border:1px solid #CFD8C2;color:${INK};font-size:10px;font-weight:800;letter-spacing:0.1em;text-transform:uppercase;text-decoration:none">How to use it</a>
    </div>
    <div style="display:flex;align-items:center;gap:9px;margin-top:24px">
      <span style="display:flex">${avatar('photo-1494790108377-be9c29b29330', 'Customer', 28)}${avatar('photo-1534528741775-53994a69daeb', 'Customer', 28)}${avatar('photo-1500648767791-00dcc994a43e', 'Customer', 28)}</span>
      <span style="font-size:10.5px;color:${MUTED}"><strong style="color:${INK}">12,000+</strong> routines started</span>
    </div>
  </div>
  <div style="flex:1 1 240px;min-height:360px;overflow:hidden">${img('photo-1598440947619-2c35fc9aa908', 'Skincare bottles on a stone shelf', 900)}</div>
</section>

<section id="ritual" style="padding:clamp(28px,7vw,40px) 20px;background:#FBFCF7;border-top:1px solid ${LINE};border-bottom:1px solid ${LINE}">
  <p style="margin:0;font-size:8.5px;font-weight:800;letter-spacing:0.2em;text-transform:uppercase;color:${GREEN}">The ritual</p>
  <h2 style="margin:10px 0 0;font-family:${SERIF};font-size:clamp(21px,6vw,26px);line-height:1.14;font-weight:500;color:${INK}">Three steps, morning and night.</h2>
  <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin-top:18px">
    <article style="padding:16px;border-radius:14px;background:${CREAM};border:1px solid ${LINE}">
      <span style="display:grid;place-items:center;width:26px;height:26px;border-radius:999px;background:${LIME};color:${GREEN};font-size:11px;font-weight:800">1</span>
      <h3 style="margin:10px 0 0;font-family:${SERIF};font-size:14px;font-weight:600;color:${INK}">Cleanse</h3>
      <p style="margin:5px 0 0;font-size:11px;line-height:1.6;color:${MUTED}">Oat milk lifts the day without stripping the barrier. Rinse warm, never hot.</p>
    </article>
    <article style="padding:16px;border-radius:14px;background:${CREAM};border:1px solid ${LINE}">
      <span style="display:grid;place-items:center;width:26px;height:26px;border-radius:999px;background:${LIME};color:${GREEN};font-size:11px;font-weight:800">2</span>
      <h3 style="margin:10px 0 0;font-family:${SERIF};font-size:14px;font-weight:600;color:${INK}">Feed</h3>
      <p style="margin:5px 0 0;font-size:11px;line-height:1.6;color:${MUTED}">Three drops of barrier serum on damp skin. Press, don’t rub.</p>
    </article>
    <article style="padding:16px;border-radius:14px;background:${CREAM};border:1px solid ${LINE}">
      <span style="display:grid;place-items:center;width:26px;height:26px;border-radius:999px;background:${LIME};color:${GREEN};font-size:11px;font-weight:800">3</span>
      <h3 style="margin:10px 0 0;font-family:${SERIF};font-size:14px;font-weight:600;color:${INK}">Seal</h3>
      <p style="margin:5px 0 0;font-size:11px;line-height:1.6;color:${MUTED}">A thin layer of night balm at the edges, where skin dries first.</p>
    </article>
  </div>
</section>

<section id="shop" style="padding:clamp(28px,7vw,40px) 20px;background:${CREAM}">
  <div style="display:flex;align-items:baseline;justify-content:space-between;gap:10px">
    <h2 style="margin:0;font-family:${SERIF};font-size:clamp(21px,6vw,26px);font-weight:500;color:${INK}">The three</h2>
    <a href="#" style="font-size:8.5px;font-weight:800;letter-spacing:0.12em;text-transform:uppercase;color:${GREEN};text-decoration:none">Full range →</a>
  </div>
  <p style="margin:7px 0 16px;font-size:11.5px;line-height:1.6;color:${MUTED}">Refillable glass, recyclable caps, no fragrance.</p>
  <div style="display:flex;flex-wrap:wrap;gap:12px">${products}</div>
</section>

<section style="padding:18px 20px;background:${GREEN};color:${CREAM}">
  <div style="display:flex;flex-wrap:wrap;gap:16px;align-items:center;justify-content:center;font-size:9.5px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase">
    <span>No fragrance</span><span>·</span><span>No essential oils</span><span>·</span><span>Dermatologist tested</span><span>·</span><span>Vegan</span>
  </div>
</section>

<section id="about" style="display:flex;flex-wrap:wrap;gap:0;background:#EAEEDF">
  <div style="flex:1 1 230px;padding:clamp(24px,7vw,36px) 22px">
    <p style="margin:0;font-size:8.5px;font-weight:800;letter-spacing:0.2em;text-transform:uppercase;color:${GREEN}">Our ingredients</p>
    <h2 style="margin:11px 0 0;font-family:${SERIF};font-size:clamp(21px,6vw,26px);line-height:1.16;font-weight:500;color:${INK}">Six actives. Nothing to hide.</h2>
    <p style="margin:12px 0 0;font-size:11.5px;line-height:1.75;color:${MUTED}">Squalane from olives, bakuchiol from babchi, oat milk, glycerin, aloe and vitamin B5. Every batch is dated and tested, and the full list is on the bottle in plain language.</p>
    <div style="margin-top:16px;display:flex;flex-direction:column">
      <div style="display:flex;justify-content:space-between;padding:9px 0;border-top:1px solid #D7DDC8;font-size:10.5px;color:${INK}"><span>Squalane</span><span style="color:${MUTED}">Barrier repair</span></div>
      <div style="display:flex;justify-content:space-between;padding:9px 0;border-top:1px solid #D7DDC8;font-size:10.5px;color:${INK}"><span>Bakuchiol</span><span style="color:${MUTED}">Gentle renewal</span></div>
      <div style="display:flex;justify-content:space-between;padding:9px 0;border-top:1px solid #D7DDC8;border-bottom:1px solid #D7DDC8;font-size:10.5px;color:${INK}"><span>Oat milk</span><span style="color:${MUTED}">Calming</span></div>
    </div>
  </div>
  <div style="flex:1 1 220px;min-height:280px;overflow:hidden">${img('photo-1556228578-8c89e6adf883', 'Botanical ingredients on a table', 800)}</div>
</section>

<section style="padding:clamp(26px,7vw,36px) 22px;background:${CREAM};text-align:center">
  <p style="margin:0 auto;max-width:420px;font-family:${SERIF};font-size:clamp(17px,5vw,21px);line-height:1.5;font-style:italic;color:${INK}">“My skin stopped reacting within two weeks. I didn’t realise how much I needed less.”</p>
  <p style="margin:12px 0 0;font-size:8.5px;font-weight:800;letter-spacing:0.18em;text-transform:uppercase;color:${MUTED}">Lerato · verified buyer</p>
</section>

<section style="padding:clamp(26px,7vw,38px) 20px;background:${INK};color:${CREAM};text-align:center">
  <p style="margin:0;font-size:8.5px;font-weight:800;letter-spacing:0.22em;text-transform:uppercase;color:${LIME}">The letter</p>
  <h2 style="margin:10px 0 0;font-family:${SERIF};font-size:clamp(21px,6vw,26px);font-weight:500">Skin notes, once a month.</h2>
  <p style="margin:8px auto 0;max-width:300px;font-size:11.5px;line-height:1.65;color:rgba(245,247,240,0.62)">Ingredient deep-dives, routine tweaks and first access to refills.</p>
  <form style="display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin:18px auto 0;max-width:400px">
    <input type="email" placeholder="Email address" style="flex:1 1 180px;padding:12px 16px;border:1px solid rgba(245,247,240,0.22);border-radius:999px;background:rgba(255,255,255,0.06);color:${CREAM};font-size:12px;font-family:${FONT}" />
    <button type="submit" style="padding:12px 22px;border:0;border-radius:999px;background:${LIME};color:${INK};font-size:10px;font-weight:800;letter-spacing:0.12em;text-transform:uppercase;cursor:pointer">Join</button>
  </form>
  <p style="margin:16px 0 0;font-size:10px;line-height:1.8;color:rgba(245,247,240,0.45)">Studio 3, 71 Roeland Street, Cape Town<br/>hello@verde.skin</p>
</section>

<footer style="padding:18px;background:#1D2721;text-align:center">
  <p style="margin:0;font-size:9px;letter-spacing:0.1em;color:rgba(245,247,240,0.4)">VERDE BOTANICALS · CAPE TOWN · © 2026</p>
</footer>`,
  css: baseCss(CREAM),
};

export default verde;
