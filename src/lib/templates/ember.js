import { baseCss, FONT, SERIF, img } from './shared';

const BG = '#12100E';
const CREAM = '#F7EFE4';
const FLAME = '#E4572E';
const MUTED = 'rgba(247,239,228,0.62)';
const CARD = 'rgba(255,255,255,0.045)';
const BORDER = 'rgba(247,239,228,0.13)';

const dishes = [
  { name: 'Charred octopus', note: 'Smoked paprika · burnt lemon', price: 'R240' },
  { name: 'Wood-fired lamb', note: 'Rosemary ash · fermented carrot', price: 'R380' },
  { name: 'Burnt honey tart', note: 'Cardamom cream · sea salt', price: 'R140' },
]
  .map(
    (dish) => `
    <article style="display:flex;align-items:baseline;gap:10px;padding:15px 0;border-bottom:1px solid ${BORDER}">
      <div style="flex:1 1 auto;min-width:0">
        <p style="margin:0;font-family:${SERIF};font-size:16px;font-weight:500;color:${CREAM}">${dish.name}</p>
        <p style="margin:4px 0 0;font-size:11px;letter-spacing:0.02em;color:${MUTED}">${dish.note}</p>
      </div>
      <span style="font-size:12px;font-weight:700;color:#E7C89A;white-space:nowrap">${dish.price}</span>
    </article>`
  )
  .join('');

const ember = {
  id: 'ember',
  name: 'Ember',
  tagline: 'Wood-fired restaurant',
  category: 'Food',
  accent: FLAME,
  accentSoft: '#2A1610',
  dark: true,
  preview: 'linear-gradient(135deg,#12100E 0%,#2C1A12 55%,#E4572E 135%)',
  html: `
<div style="padding:8px 16px;background:#0B0A08;color:rgba(247,239,228,0.6);text-align:center;font-size:8.5px;font-weight:700;letter-spacing:0.22em;text-transform:uppercase">Open Tue–Sun · 18:00 till late · 14 Kloof Street, Cape Town</div>
<header style="display:flex;align-items:center;justify-content:space-between;gap:12px;padding:16px 20px;background:rgba(18,16,14,0.96);border-bottom:1px solid ${BORDER}">
  <strong style="font-family:${SERIF};font-size:20px;font-weight:500;letter-spacing:0.3em;color:${CREAM}">EMBER</strong>
  <nav style="display:inline-flex;gap:16px;font-size:10px;font-weight:700;letter-spacing:0.16em;text-transform:uppercase;color:${MUTED}">
    <a href="#menu" style="color:inherit;text-decoration:none">Menu</a>
    <a href="#story" style="color:inherit;text-decoration:none">Story</a>
    <a href="#visit" style="color:inherit;text-decoration:none">Visit</a>
  </nav>
  <a href="#visit" style="padding:10px 18px;border-radius:2px;background:${FLAME};color:#fff;font-size:9.5px;font-weight:800;letter-spacing:0.14em;text-transform:uppercase;text-decoration:none;white-space:nowrap">Reserve</a>
</header>

<section style="position:relative;height:470px;overflow:hidden;background:#1B1410">
  ${img('photo-1414235077428-338989a2e8c0', 'Candlelit dining room at Ember', 1200, 'position:absolute;inset:0;')}
  <div style="position:absolute;inset:0;background:linear-gradient(180deg,rgba(18,16,14,0.55) 0%,rgba(18,16,14,0.18) 38%,rgba(18,16,14,0.94) 100%)"></div>
  <div style="position:absolute;left:0;right:0;bottom:0;padding:30px 22px">
    <p style="margin:0;font-size:9px;font-weight:800;letter-spacing:0.26em;text-transform:uppercase;color:#E7C89A">Wood-fired kitchen · Est. 2018</p>
    <h1 style="margin:14px 0 0;font-family:${SERIF};font-size:clamp(32px,9vw,48px);line-height:1;font-weight:500;letter-spacing:-0.01em;color:${CREAM}">Fire, salt,<br/>time.</h1>
    <p style="margin:14px 0 0;max-width:310px;font-size:12.5px;line-height:1.7;color:rgba(247,239,228,0.76)">A twelve-seat kitchen built around one wood oven, two farmers and whatever the coast sent that morning.</p>
    <div style="display:flex;flex-wrap:wrap;gap:9px;margin-top:20px">
      <a href="#visit" style="padding:13px 24px;border-radius:2px;background:${FLAME};color:#fff;font-size:10px;font-weight:800;letter-spacing:0.14em;text-transform:uppercase;text-decoration:none">Book a table</a>
      <a href="#menu" style="padding:13px 24px;border-radius:2px;border:1px solid rgba(247,239,228,0.3);color:${CREAM};font-size:10px;font-weight:800;letter-spacing:0.14em;text-transform:uppercase;text-decoration:none">See the menu</a>
    </div>
  </div>
</section>

<section id="menu" style="padding:clamp(28px,7vw,40px) 20px;background:${BG}">
  <div style="display:flex;align-items:baseline;justify-content:space-between;gap:10px">
    <h2 style="margin:0;font-family:${SERIF};font-size:clamp(22px,6vw,27px);font-weight:500;color:${CREAM}">From the fire</h2>
    <span style="font-size:9px;font-weight:800;letter-spacing:0.16em;text-transform:uppercase;color:${FLAME}">Winter menu</span>
  </div>
  <p style="margin:8px 0 8px;font-size:11.5px;line-height:1.6;color:${MUTED}">Four courses, one seating. Dishes change with the market — these are this week’s.</p>
  ${dishes}
  <p style="margin:14px 0 0;font-size:10px;line-height:1.6;color:rgba(247,239,228,0.4)">Full tasting menu R680 · wine pairing R420. Vegetarian menu on request.</p>
</section>

<section id="story" style="display:flex;flex-wrap:wrap;gap:0;background:#0B0A08">
  <div style="flex:1 1 240px;min-height:280px;overflow:hidden">${img('photo-1556910103-1c02745aae4d', 'Chef working over the wood oven', 800)}</div>
  <div style="flex:1 1 260px;padding:clamp(24px,7vw,38px) 22px">
    <p style="margin:0;font-size:9px;font-weight:800;letter-spacing:0.22em;text-transform:uppercase;color:#E7C89A">The kitchen</p>
    <h2 style="margin:12px 0 0;font-family:${SERIF};font-size:clamp(21px,6vw,26px);line-height:1.16;font-weight:500;color:${CREAM}">Everything passes through flame.</h2>
    <p style="margin:12px 0 0;font-size:12px;line-height:1.75;color:${MUTED}">No gas, no induction — just fynbos coals and a chef who refuses to plate anything that hasn’t met the fire. Produce arrives twice a week from two farms outside Stellenbosch.</p>
    <div style="display:flex;flex-wrap:wrap;gap:18px;margin-top:22px">
      <div><p style="margin:0;font-family:${SERIF};font-size:22px;color:${CREAM}">12</p><p style="margin:2px 0 0;font-size:8.5px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;color:rgba(247,239,228,0.42)">Seats a night</p></div>
      <div><p style="margin:0;font-family:${SERIF};font-size:22px;color:${CREAM}">2</p><p style="margin:2px 0 0;font-size:8.5px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;color:rgba(247,239,228,0.42)">Partner farms</p></div>
      <div><p style="margin:0;font-family:${SERIF};font-size:22px;color:${CREAM}">1</p><p style="margin:2px 0 0;font-size:8.5px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;color:rgba(247,239,228,0.42)">Wood oven</p></div>
    </div>
  </div>
</section>

<section style="padding:clamp(26px,7vw,36px) 22px;background:${BG};text-align:center;border-top:1px solid ${BORDER};border-bottom:1px solid ${BORDER}">
  <p style="margin:0 auto;max-width:420px;font-family:${SERIF};font-size:clamp(17px,5vw,21px);line-height:1.5;font-style:italic;color:${CREAM}">“The kind of dinner you talk about for a week — and book again before you’ve left the table.”</p>
  <p style="margin:12px 0 0;font-size:9px;font-weight:800;letter-spacing:0.2em;text-transform:uppercase;color:rgba(247,239,228,0.4)">Eat Out Awards · 2026</p>
</section>

<section id="visit" style="padding:clamp(26px,7vw,38px) 20px;background:${BG}">
  <div style="display:flex;flex-wrap:wrap;gap:16px;align-items:flex-start">
    <div style="flex:1 1 200px">
      <p style="margin:0;font-size:9px;font-weight:800;letter-spacing:0.22em;text-transform:uppercase;color:${FLAME}">Reservations</p>
      <h2 style="margin:12px 0 0;font-family:${SERIF};font-size:clamp(21px,6vw,26px);line-height:1.14;font-weight:500;color:${CREAM}">One seating.<br/>Book ahead.</h2>
      <p style="margin:12px 0 0;font-size:11.5px;line-height:1.7;color:${MUTED}">Tables are released six weeks out. For parties over six, email us directly.</p>
      <p style="margin:16px 0 0;font-size:11px;line-height:1.8;color:rgba(247,239,228,0.55)">14 Kloof Street, Gardens<br/>Cape Town 8001<br/>hello@ember.restaurant</p>
    </div>
    <form style="flex:1 1 250px;padding:20px;border-radius:4px;border:1px solid ${BORDER};background:${CARD}">
      <label style="display:block;font-size:8.5px;font-weight:800;letter-spacing:0.14em;text-transform:uppercase;color:rgba(247,239,228,0.45)">Name</label>
      <input type="text" placeholder="Your name" style="width:100%;margin:6px 0 12px;padding:11px 12px;border:1px solid ${BORDER};border-radius:2px;background:rgba(255,255,255,0.05);color:${CREAM};font-size:12px;font-family:${FONT}" />
      <label style="display:block;font-size:8.5px;font-weight:800;letter-spacing:0.14em;text-transform:uppercase;color:rgba(247,239,228,0.45)">Email</label>
      <input type="email" placeholder="you@email.com" style="width:100%;margin:6px 0 12px;padding:11px 12px;border:1px solid ${BORDER};border-radius:2px;background:rgba(255,255,255,0.05);color:${CREAM};font-size:12px;font-family:${FONT}" />
      <div style="display:flex;gap:10px">
        <div style="flex:1 1 0">
          <label style="display:block;font-size:8.5px;font-weight:800;letter-spacing:0.14em;text-transform:uppercase;color:rgba(247,239,228,0.45)">Date</label>
          <input type="date" style="width:100%;margin:6px 0 0;padding:11px 10px;border:1px solid ${BORDER};border-radius:2px;background:rgba(255,255,255,0.05);color:${CREAM};font-size:11px;font-family:${FONT}" />
        </div>
        <div style="flex:1 1 0">
          <label style="display:block;font-size:8.5px;font-weight:800;letter-spacing:0.14em;text-transform:uppercase;color:rgba(247,239,228,0.45)">Guests</label>
          <input type="number" min="1" max="6" placeholder="2" style="width:100%;margin:6px 0 0;padding:11px 10px;border:1px solid ${BORDER};border-radius:2px;background:rgba(255,255,255,0.05);color:${CREAM};font-size:11px;font-family:${FONT}" />
        </div>
      </div>
      <button type="submit" style="width:100%;margin-top:14px;padding:13px;border:0;border-radius:2px;background:${FLAME};color:#fff;font-size:10px;font-weight:800;letter-spacing:0.14em;text-transform:uppercase;cursor:pointer">Request a table</button>
    </form>
  </div>
</section>

<footer style="padding:20px;background:#0B0A08;text-align:center;border-top:1px solid ${BORDER}">
  <strong style="font-family:${SERIF};font-size:13px;font-weight:500;letter-spacing:0.3em;color:${CREAM}">EMBER</strong>
  <p style="margin:8px 0 0;font-size:9px;letter-spacing:0.08em;color:rgba(247,239,228,0.35)">© 2026 Ember Restaurant · Instagram · Newsletter</p>
</footer>`,
  css: baseCss(BG),
};

export default ember;
