import { baseCss, FONT, DISPLAY, SERIF, img } from './shared';

const CREAM = '#F6F0E6';
const INK = '#2A2119';
const COFFEE = '#6B4226';
const GOLD = '#C08A4E';
const MUTED = '#6E6154';

const bags = [
  { photo: 'photo-1447933601403-0c6688de566e', name: 'Harbor Blend', note: 'Chocolate · hazelnut', price: 'R145' },
  { photo: 'photo-1559056199-641a0ac8b55e', name: 'Single Origin', note: 'Ethiopia · jasmine', price: 'R175' },
  { photo: 'photo-1495474472287-4d71bcdd2085', name: 'Night Roast', note: 'Dark · molasses', price: 'R155' },
]
  .map(
    (bag) => `
    <article style="flex:1 1 150px;min-width:0;padding:10px;border-radius:16px;background:#FFFDF8;border:1px solid #E4D8C6">
      <div style="height:170px;border-radius:11px;overflow:hidden;background:#E7D9C4">${img(bag.photo, bag.name, 600)}</div>
      <h3 style="margin:11px 0 0;font-family:${SERIF};font-size:15px;font-weight:600;color:${INK}">${bag.name}</h3>
      <p style="margin:3px 0 0;font-size:10px;letter-spacing:0.04em;color:${MUTED}">${bag.note}</p>
      <div style="display:flex;align-items:center;justify-content:space-between;margin-top:8px">
        <span style="font-size:12px;font-weight:700;color:${COFFEE}">${bag.price}</span>
        <span style="font-size:9px;font-weight:800;letter-spacing:0.1em;text-transform:uppercase;color:${GOLD};border-bottom:1px solid ${GOLD};padding-bottom:1px">Add to bag</span>
      </div>
    </article>`
  )
  .join('');

const harbor = {
  id: 'harbor',
  name: 'Harbor',
  tagline: 'Specialty coffee roaster',
  category: 'Café',
  accent: GOLD,
  accentSoft: '#F3E4CE',
  preview: 'linear-gradient(135deg,#2A2119 0%,#6B4226 52%,#C08A4E 130%)',
  html: `
<header style="display:flex;align-items:center;justify-content:space-between;gap:10px;padding:16px 20px;background:${CREAM};border-bottom:1px solid #E4D8C6">
  <div style="display:flex;align-items:center;gap:8px">
    <span style="display:grid;place-items:center;width:28px;height:28px;border-radius:999px;background:${COFFEE};color:${CREAM};font-size:13px">☕</span>
    <strong style="font-family:${DISPLAY};font-size:16px;letter-spacing:0.14em;color:${INK}">HARBOR</strong>
  </div>
  <nav style="display:inline-flex;gap:14px;font-size:10.5px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;color:${MUTED}">
    <a href="#coffee" style="color:inherit;text-decoration:none">Coffee</a>
    <a href="#brew" style="color:inherit;text-decoration:none">Brew guide</a>
    <a href="#visit" style="color:inherit;text-decoration:none">Visit</a>
  </nav>
  <a href="#coffee" style="padding:9px 15px;border-radius:999px;background:${COFFEE};color:${CREAM};font-size:9.5px;font-weight:800;letter-spacing:0.1em;text-transform:uppercase;text-decoration:none;white-space:nowrap">Shop beans</a>
</header>

<section style="display:flex;flex-wrap:wrap;gap:0;background:${CREAM}">
  <div style="flex:1 1 260px;padding:clamp(30px,8vw,48px) 22px">
    <span style="display:inline-flex;align-items:center;gap:6px;padding:5px 11px;border-radius:999px;background:#F0E2CB;color:${COFFEE};font-size:8.5px;font-weight:800;letter-spacing:0.14em;text-transform:uppercase">Roasted in Woodstock since 2014</span>
    <h1 style="margin:16px 0 0;font-family:${SERIF};font-size:clamp(29px,8vw,40px);line-height:1.04;font-weight:500;letter-spacing:-0.015em;color:${INK}">Small batches.<br/>Loud flavour.</h1>
    <p style="margin:14px 0 0;max-width:330px;font-size:13px;line-height:1.7;color:${MUTED}">We roast twice a week on a 1970s Probat, bag it the same afternoon and get it to your kitchen within 48 hours.</p>
    <div style="display:flex;flex-wrap:wrap;gap:9px;margin-top:22px">
      <a href="#coffee" style="padding:13px 22px;border-radius:999px;background:${INK};color:${CREAM};font-size:10.5px;font-weight:800;letter-spacing:0.1em;text-transform:uppercase;text-decoration:none">Choose your roast</a>
      <a href="#brew" style="padding:13px 22px;border-radius:999px;border:1px solid #D8C8B2;color:${INK};font-size:10.5px;font-weight:800;letter-spacing:0.1em;text-transform:uppercase;text-decoration:none">How to brew</a>
    </div>
    <div style="display:flex;flex-wrap:wrap;gap:18px;margin-top:26px">
      <div><p style="margin:0;font-family:${DISPLAY};font-size:18px;color:${INK}">4.9★</p><p style="margin:2px 0 0;font-size:8.5px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;color:${MUTED}">2,100 reviews</p></div>
      <div><p style="margin:0;font-family:${DISPLAY};font-size:18px;color:${INK}">48h</p><p style="margin:2px 0 0;font-size:8.5px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;color:${MUTED}">Roast to door</p></div>
      <div><p style="margin:0;font-family:${DISPLAY};font-size:18px;color:${INK}">100%</p><p style="margin:2px 0 0;font-size:8.5px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;color:${MUTED}">Direct trade</p></div>
    </div>
  </div>
  <div style="flex:1 1 240px;min-height:340px;overflow:hidden">${img('photo-1442512595331-e89e73853f31', 'Barista pouring a filter coffee', 900)}</div>
</section>

<section id="coffee" style="padding:clamp(26px,7vw,38px) 20px;background:#FBF6EC">
  <div style="display:flex;align-items:baseline;justify-content:space-between;gap:10px">
    <h2 style="margin:0;font-family:${SERIF};font-size:clamp(21px,6vw,26px);font-weight:500;color:${INK}">This week’s roast</h2>
    <a href="#" style="font-size:9px;font-weight:800;letter-spacing:0.12em;text-transform:uppercase;color:${GOLD};text-decoration:none">All coffee →</a>
  </div>
  <p style="margin:7px 0 16px;font-size:11.5px;line-height:1.6;color:${MUTED}">Whole bean or ground to order. Subscribers save 15% and skip the queue.</p>
  <div style="display:flex;flex-wrap:wrap;gap:12px">${bags}</div>
</section>

<section style="display:flex;flex-wrap:wrap;gap:12px;padding:22px 20px;background:${COFFEE};color:${CREAM}">
  <div style="flex:1 1 130px"><p style="margin:0;font-size:10px;font-weight:800;letter-spacing:0.1em;text-transform:uppercase">Free delivery</p><p style="margin:5px 0 0;font-size:10.5px;line-height:1.5;color:rgba(246,240,230,0.7)">On every order over R350.</p></div>
  <div style="flex:1 1 130px"><p style="margin:0;font-size:10px;font-weight:800;letter-spacing:0.1em;text-transform:uppercase">Roasted to order</p><p style="margin:5px 0 0;font-size:10.5px;line-height:1.5;color:rgba(246,240,230,0.7)">Never older than five days.</p></div>
  <div style="flex:1 1 130px"><p style="margin:0;font-size:10px;font-weight:800;letter-spacing:0.1em;text-transform:uppercase">Cancel anytime</p><p style="margin:5px 0 0;font-size:10.5px;line-height:1.5;color:rgba(246,240,230,0.7)">Pause or skip in one tap.</p></div>
</section>

<section id="brew" style="padding:clamp(26px,7vw,38px) 20px;background:${CREAM}">
  <p style="margin:0;font-size:9px;font-weight:800;letter-spacing:0.2em;text-transform:uppercase;color:${GOLD}">The brew guide</p>
  <h2 style="margin:10px 0 0;font-family:${SERIF};font-size:clamp(21px,6vw,26px);line-height:1.14;font-weight:500;color:${INK}">Better coffee in three steps.</h2>
  <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin-top:18px">
    <article style="padding:16px;border-radius:14px;background:#FFFDF8;border:1px solid #E4D8C6">
      <span style="display:grid;place-items:center;width:26px;height:26px;border-radius:999px;background:#F0E2CB;color:${COFFEE};font-size:11px;font-weight:800">1</span>
      <h3 style="margin:10px 0 0;font-size:12.5px;color:${INK}">Weigh, don’t scoop</h3>
      <p style="margin:5px 0 0;font-size:11px;line-height:1.6;color:${MUTED}">60g of coffee per litre of water. A scale beats any spoon.</p>
    </article>
    <article style="padding:16px;border-radius:14px;background:#FFFDF8;border:1px solid #E4D8C6">
      <span style="display:grid;place-items:center;width:26px;height:26px;border-radius:999px;background:#F0E2CB;color:${COFFEE};font-size:11px;font-weight:800">2</span>
      <h3 style="margin:10px 0 0;font-size:12.5px;color:${INK}">Water at 94°C</h3>
      <p style="margin:5px 0 0;font-size:11px;line-height:1.6;color:${MUTED}">Off the boil for thirty seconds. Too hot scorches the florals.</p>
    </article>
    <article style="padding:16px;border-radius:14px;background:#FFFDF8;border:1px solid #E4D8C6">
      <span style="display:grid;place-items:center;width:26px;height:26px;border-radius:999px;background:#F0E2CB;color:${COFFEE};font-size:11px;font-weight:800">3</span>
      <h3 style="margin:10px 0 0;font-size:12.5px;color:${INK}">Give it four minutes</h3>
      <p style="margin:5px 0 0;font-size:11px;line-height:1.6;color:${MUTED}">Stir the crust, let it settle, then pour slow and steady.</p>
    </article>
  </div>
</section>

<section style="display:flex;flex-wrap:wrap;gap:16px;align-items:center;padding:clamp(26px,7vw,36px) 20px;background:#FBF6EC;border-top:1px solid #E4D8C6">
  <div style="flex:1 1 190px">
    <p style="margin:0;font-family:${SERIF};font-size:clamp(17px,5vw,21px);line-height:1.45;font-style:italic;color:${INK}">“The only subscription I’ve never cancelled. The Night Roast ruined every café for me.”</p>
    <p style="margin:10px 0 0;font-size:9px;font-weight:800;letter-spacing:0.16em;text-transform:uppercase;color:${MUTED}">Sipho M. · subscriber since 2021</p>
  </div>
  <div style="flex:1 1 200px;height:150px;border-radius:16px;overflow:hidden">${img('photo-1554118811-1e0d58224f24', 'The Harbor café counter', 700)}</div>
</section>

<section id="visit" style="padding:clamp(26px,7vw,38px) 20px;background:${INK};color:${CREAM};text-align:center">
  <p style="margin:0;font-size:9px;font-weight:800;letter-spacing:0.22em;text-transform:uppercase;color:${GOLD}">Join the roster</p>
  <h2 style="margin:10px 0 0;font-family:${SERIF};font-size:clamp(21px,6vw,26px);font-weight:500">One email, every other Friday.</h2>
  <p style="margin:8px auto 0;max-width:300px;font-size:11.5px;line-height:1.65;color:rgba(246,240,230,0.65)">New lots, brew notes and a code for your first bag.</p>
  <form style="display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin:18px auto 0;max-width:400px">
    <input type="email" placeholder="Email address" style="flex:1 1 180px;padding:12px 14px;border:1px solid rgba(246,240,230,0.24);border-radius:999px;background:rgba(255,255,255,0.06);color:${CREAM};font-size:12px;font-family:${FONT}" />
    <button type="submit" style="padding:12px 22px;border:0;border-radius:999px;background:${GOLD};color:${INK};font-size:10px;font-weight:800;letter-spacing:0.12em;text-transform:uppercase;cursor:pointer">Subscribe</button>
  </form>
  <p style="margin:16px 0 0;font-size:10px;line-height:1.7;color:rgba(246,240,230,0.45)">Unit 4, 88 Sir Lowry Road, Woodstock · Mon–Sat 07:00–16:00</p>
</section>

<footer style="padding:18px;background:#211A14;text-align:center">
  <p style="margin:0;font-size:9px;letter-spacing:0.1em;color:rgba(246,240,230,0.4)">HARBOR COFFEE ROASTERS · CAPE TOWN · © 2026</p>
</footer>`,
  css: baseCss(CREAM),
};

export default harbor;
