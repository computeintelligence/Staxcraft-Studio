import { baseCss, FONT, DISPLAY, avatar, img } from './shared';

const NIGHT = '#111110';
const BONE = '#EFE7DA';
const RUST = '#C0562F';
const MUTED = 'rgba(239,231,218,0.6)';
const BORDER = 'rgba(239,231,218,0.13)';

const services = [
  { name: 'The Marrow Cut', note: 'Consultation, wash, cut, hot towel', time: '45 min', price: 'R380' },
  { name: 'Beard & Blade', note: 'Shape, line-up, straight-razor finish', time: '30 min', price: 'R240' },
  { name: 'The Full Ritual', note: 'Cut, beard, scalp massage, whisky', time: '75 min', price: 'R620' },
]
  .map(
    (service) => `
    <div style="display:flex;align-items:baseline;gap:10px;padding:15px 0;border-top:1px solid ${BORDER}">
      <div style="flex:1 1 auto;min-width:0">
        <p style="margin:0;font-family:${DISPLAY};font-size:14px;font-weight:600;color:${BONE}">${service.name}</p>
        <p style="margin:3px 0 0;font-size:10.5px;color:${MUTED}">${service.note} · ${service.time}</p>
      </div>
      <span style="font-size:12px;font-weight:700;color:${RUST};white-space:nowrap">${service.price}</span>
    </div>`
  )
  .join('');

const marrow = {
  id: 'marrow',
  name: 'Marrow',
  tagline: 'Barber shop',
  category: 'Grooming',
  accent: RUST,
  accentSoft: '#2B1710',
  dark: true,
  preview: 'linear-gradient(135deg,#111110 0%,#2A1A14 55%,#C0562F 140%)',
  html: `
<header style="display:flex;align-items:center;justify-content:space-between;gap:12px;padding:16px 20px;background:${NIGHT};border-bottom:1px solid ${BORDER}">
  <strong style="font-family:${DISPLAY};font-size:17px;font-weight:700;letter-spacing:0.2em;color:${BONE}">MARROW</strong>
  <nav style="display:inline-flex;gap:14px;font-size:9.5px;font-weight:700;letter-spacing:0.13em;text-transform:uppercase;color:${MUTED}">
    <a href="#services" style="color:inherit;text-decoration:none">Services</a>
    <a href="#barbers" style="color:inherit;text-decoration:none">Barbers</a>
    <a href="#book" style="color:inherit;text-decoration:none">Book</a>
  </nav>
  <a href="#book" style="padding:9px 16px;border-radius:3px;background:${RUST};color:#fff;font-size:9px;font-weight:800;letter-spacing:0.13em;text-transform:uppercase;text-decoration:none;white-space:nowrap">Book a chair</a>
</header>

<section style="position:relative;height:450px;overflow:hidden;background:#1A1614">
  ${img('photo-1503951914875-452162b0f3f1', 'Barber finishing a fade', 1200, 'position:absolute;inset:0;filter:grayscale(0.3) contrast(1.05);')}
  <div style="position:absolute;inset:0;background:linear-gradient(160deg,rgba(17,17,16,0.85) 0%,rgba(17,17,16,0.2) 45%,rgba(17,17,16,0.94) 100%)"></div>
  <div style="position:absolute;left:0;right:0;bottom:0;padding:28px 22px">
    <p style="margin:0;font-size:8.5px;font-weight:800;letter-spacing:0.26em;text-transform:uppercase;color:${RUST}">Est. 2016 · Woodstock</p>
    <h1 style="margin:14px 0 0;font-family:${DISPLAY};font-size:clamp(30px,9vw,44px);line-height:0.98;letter-spacing:-0.04em;color:${BONE}">Sharp cuts.<br/>Slow rituals.</h1>
    <p style="margin:14px 0 0;max-width:300px;font-size:12.5px;line-height:1.7;color:rgba(239,231,218,0.72)">Four chairs, one rule: no cut leaves this room in a hurry. Walk-ins welcome, appointments preferred.</p>
    <div style="display:flex;flex-wrap:wrap;gap:9px;margin-top:20px">
      <a href="#book" style="padding:13px 22px;border-radius:3px;background:${RUST};color:#fff;font-size:10px;font-weight:800;letter-spacing:0.12em;text-transform:uppercase;text-decoration:none">Book online</a>
      <a href="#services" style="padding:13px 22px;border-radius:3px;border:1px solid rgba(239,231,218,0.3);color:${BONE};font-size:10px;font-weight:800;letter-spacing:0.12em;text-transform:uppercase;text-decoration:none">See services</a>
    </div>
  </div>
</section>

<section id="services" style="padding:clamp(28px,7vw,40px) 20px;background:${NIGHT}">
  <div style="display:flex;align-items:baseline;justify-content:space-between;gap:10px">
    <h2 style="margin:0;font-family:${DISPLAY};font-size:clamp(20px,6vw,25px);letter-spacing:-0.03em;color:${BONE}">The menu</h2>
    <span style="font-size:8.5px;font-weight:800;letter-spacing:0.14em;text-transform:uppercase;color:${RUST}">No hidden extras</span>
  </div>
  <p style="margin:8px 0 6px;font-size:11.5px;line-height:1.6;color:${MUTED}">Every service starts with a conversation and ends with a hot towel.</p>
  ${services}
</section>

<section style="display:flex;flex-wrap:wrap;gap:8px;padding:6px 20px 26px;background:${NIGHT}">
  <div style="flex:1 1 130px;height:180px;border-radius:10px;overflow:hidden">${img('photo-1585747860715-2ba37e788b70', 'Inside the shop', 500)}</div>
  <div style="flex:1 1 130px;height:180px;border-radius:10px;overflow:hidden">${img('photo-1599351431202-1e0f0137899a', 'Straight razor detail', 500)}</div>
  <div style="flex:1 1 130px;height:180px;border-radius:10px;overflow:hidden">${img('photo-1621605815971-fbc98d665033', 'Finished fade', 500)}</div>
</section>

<section id="barbers" style="display:flex;flex-wrap:wrap;gap:14px;padding:6px 20px clamp(26px,7vw,36px);background:${NIGHT}">
  <div style="flex:1 1 180px;padding:16px;border-radius:14px;border:1px solid ${BORDER};background:rgba(255,255,255,0.03)">
    <div style="display:flex;align-items:center;gap:10px">
      ${avatar('photo-1506794778202-cad84cf45f1d', 'Marco Silva', 40)}
      <div><p style="margin:0;font-size:12px;font-weight:700;color:${BONE}">Marco Silva</p><p style="margin:2px 0 0;font-size:9px;color:${MUTED}">Owner · fades &amp; classic cuts</p></div>
    </div>
    <p style="margin:10px 0 0;font-size:10.5px;line-height:1.6;color:${MUTED}">Eighteen years behind the chair. Ask him about the 1972 Triumph.</p>
  </div>
  <div style="flex:1 1 180px;padding:16px;border-radius:14px;border:1px solid ${BORDER};background:rgba(255,255,255,0.03)">
    <div style="display:flex;align-items:center;gap:10px">
      ${avatar('photo-1500648767791-00dcc994a43e', 'Jonas Reiter', 40)}
      <div><p style="margin:0;font-size:12px;font-weight:700;color:${BONE}">Jonas Reiter</p><p style="margin:2px 0 0;font-size:9px;color:${MUTED}">Beards · straight razor</p></div>
    </div>
    <p style="margin:10px 0 0;font-size:10.5px;line-height:1.6;color:${MUTED}">The steadiest hand in the shop. Book the full ritual, take your time.</p>
  </div>
</section>

<section style="padding:16px 20px;background:${RUST};color:#fff">
  <div style="display:flex;flex-wrap:wrap;gap:16px;align-items:center;justify-content:center;font-family:${DISPLAY};font-size:10.5px;font-weight:700;letter-spacing:0.08em">
    <span>Open Mon–Sat 09:00–19:00</span><span>·</span><span>Walk-ins until 17:00</span><span>·</span><span>4.9★ on Google</span>
  </div>
</section>

<section id="book" style="padding:clamp(26px,7vw,38px) 20px;background:${NIGHT}">
  <div style="display:flex;flex-wrap:wrap;gap:16px;align-items:flex-start">
    <div style="flex:1 1 200px">
      <p style="margin:0;font-size:8.5px;font-weight:800;letter-spacing:0.2em;text-transform:uppercase;color:${RUST}">Appointments</p>
      <h2 style="margin:11px 0 0;font-family:${DISPLAY};font-size:clamp(21px,6vw,26px);line-height:1.12;letter-spacing:-0.03em;color:${BONE}">Take a chair.</h2>
      <p style="margin:12px 0 0;font-size:11.5px;line-height:1.7;color:${MUTED}">Pick a service and a barber, and we’ll confirm by SMS within the hour.</p>
      <p style="margin:16px 0 0;font-size:10.5px;line-height:1.8;color:rgba(239,231,218,0.5)">44 Albert Road, Woodstock<br/>+27 21 555 0164<br/>cut@marrow.barber</p>
    </div>
    <form style="flex:1 1 250px;padding:18px;border:1px solid ${BORDER};border-radius:6px;background:rgba(255,255,255,0.03)">
      <label style="display:block;font-size:8px;font-weight:800;letter-spacing:0.14em;text-transform:uppercase;color:${MUTED}">Name</label>
      <input type="text" placeholder="Your name" style="width:100%;margin:6px 0 12px;padding:11px 12px;border:1px solid ${BORDER};border-radius:4px;background:rgba(255,255,255,0.05);color:${BONE};font-size:12px;font-family:${FONT}" />
      <label style="display:block;font-size:8px;font-weight:800;letter-spacing:0.14em;text-transform:uppercase;color:${MUTED}">Phone</label>
      <input type="tel" placeholder="+27 …" style="width:100%;margin:6px 0 12px;padding:11px 12px;border:1px solid ${BORDER};border-radius:4px;background:rgba(255,255,255,0.05);color:${BONE};font-size:12px;font-family:${FONT}" />
      <div style="display:flex;gap:9px">
        <div style="flex:1 1 0">
          <label style="display:block;font-size:8px;font-weight:800;letter-spacing:0.14em;text-transform:uppercase;color:${MUTED}">Service</label>
          <select style="width:100%;margin:6px 0 0;padding:11px 10px;border:1px solid ${BORDER};border-radius:4px;background:#1B1917;color:${BONE};font-size:11px;font-family:${FONT}">
            <option>The Marrow Cut</option><option>Beard &amp; Blade</option><option>The Full Ritual</option>
          </select>
        </div>
        <div style="flex:1 1 0">
          <label style="display:block;font-size:8px;font-weight:800;letter-spacing:0.14em;text-transform:uppercase;color:${MUTED}">Date</label>
          <input type="date" style="width:100%;margin:6px 0 0;padding:11px 10px;border:1px solid ${BORDER};border-radius:4px;background:rgba(255,255,255,0.05);color:${BONE};font-size:11px;font-family:${FONT}" />
        </div>
      </div>
      <button type="submit" style="width:100%;margin-top:14px;padding:12px;border:0;border-radius:4px;background:${RUST};color:#fff;font-size:9.5px;font-weight:800;letter-spacing:0.13em;text-transform:uppercase;cursor:pointer">Request appointment</button>
    </form>
  </div>
</section>

<footer style="padding:18px 20px;background:#0B0B0A;text-align:center;border-top:1px solid ${BORDER}">
  <p style="margin:0;font-size:9px;letter-spacing:0.1em;color:rgba(239,231,218,0.35)">MARROW BARBER CO. · WOODSTOCK, CAPE TOWN · © 2026</p>
</footer>`,
  css: baseCss(NIGHT),
};

export default marrow;
