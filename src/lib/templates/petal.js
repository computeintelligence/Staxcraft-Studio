import { baseCss, FONT, DISPLAY, avatar, img } from './shared';

const CREAM = '#FFF9F2';
const INK = '#3B2F2A';
const CORAL = '#E76F51';
const TEAL = '#2A9D8F';
const MUTED = '#7A6B63';
const LINE = '#F0E2D6';

const services = [
  { icon: '🩺', name: 'Wellness checks', note: 'Full nose-to-tail exam, vaccinations and a plan you understand.' },
  { icon: '🦷', name: 'Dental & grooming', note: 'Scaling, polish and a wash — usually in the same visit.' },
  { icon: '🏠', name: 'Home visits', note: 'For anxious pets and multi-cat households, across the City Bowl.' },
]
  .map(
    (service) => `
    <article style="flex:1 1 150px;min-width:0;padding:17px;border-radius:16px;background:#fff;border:1px solid ${LINE}">
      <span style="display:grid;place-items:center;width:34px;height:34px;border-radius:11px;background:#FFF0EA;font-size:15px">${service.icon}</span>
      <h3 style="margin:11px 0 0;font-family:${DISPLAY};font-size:13.5px;font-weight:600;color:${INK}">${service.name}</h3>
      <p style="margin:5px 0 0;font-size:11px;line-height:1.65;color:${MUTED}">${service.note}</p>
    </article>`
  )
  .join('');

const petal = {
  id: 'petal',
  name: 'Petal',
  tagline: 'Veterinary clinic',
  category: 'Pets',
  accent: CORAL,
  accentSoft: '#FBE7DF',
  preview: 'linear-gradient(135deg,#3B2F2A 0%,#8A5A4A 50%,#E76F51 120%,#2A9D8F 170%)',
  html: `
<header style="display:flex;align-items:center;justify-content:space-between;gap:12px;padding:16px 20px;background:${CREAM};border-bottom:1px solid ${LINE}">
  <div style="display:flex;align-items:center;gap:8px">
    <span style="display:grid;place-items:center;width:28px;height:28px;border-radius:999px;background:${CORAL};color:#fff;font-size:13px">🐾</span>
    <strong style="font-family:${DISPLAY};font-size:16px;letter-spacing:-0.02em;color:${INK}">Petal</strong>
  </div>
  <nav style="display:inline-flex;gap:14px;font-size:10.5px;font-weight:600;color:${MUTED}">
    <a href="#services" style="color:inherit;text-decoration:none">Services</a>
    <a href="#team" style="color:inherit;text-decoration:none">Vets</a>
    <a href="#book" style="color:inherit;text-decoration:none">Visit</a>
  </nav>
  <a href="#book" style="padding:9px 16px;border-radius:999px;background:${TEAL};color:#fff;font-size:9.5px;font-weight:800;letter-spacing:0.08em;text-transform:uppercase;text-decoration:none;white-space:nowrap">Book a visit</a>
</header>

<section style="position:relative;height:430px;overflow:hidden;background:#5A4A42">
  ${img('photo-1548199973-03cce0bbc87b', 'Two dogs running in the park', 1200, 'position:absolute;inset:0;')}
  <div style="position:absolute;inset:0;background:linear-gradient(180deg,rgba(59,47,42,0.5) 0%,rgba(59,47,42,0.12) 38%,rgba(59,47,42,0.9) 100%)"></div>
  <div style="position:absolute;left:0;right:0;bottom:0;padding:28px 22px">
    <p style="margin:0;font-size:8.5px;font-weight:800;letter-spacing:0.24em;text-transform:uppercase;color:#FFC9B6">Cape Town · cats &amp; dogs welcome</p>
    <h1 style="margin:14px 0 0;font-family:${DISPLAY};font-size:clamp(28px,8vw,40px);line-height:1.06;letter-spacing:-0.04em;color:#fff">Gentle hands,<br/>happy tails.</h1>
    <p style="margin:12px 0 0;max-width:310px;font-size:12.5px;line-height:1.7;color:rgba(255,255,255,0.8)">A small neighbourhood clinic that takes the time to let your pet settle before anything sharp comes out.</p>
    <div style="display:flex;flex-wrap:wrap;gap:9px;margin-top:20px">
      <a href="#book" style="padding:13px 24px;border-radius:999px;background:${CORAL};color:#fff;font-size:10.5px;font-weight:800;text-decoration:none">Book an appointment</a>
      <a href="#services" style="padding:13px 24px;border-radius:999px;border:1px solid rgba(255,255,255,0.3);color:#fff;font-size:10.5px;font-weight:700;text-decoration:none">Our services</a>
    </div>
  </div>
</section>

<section style="display:flex;flex-wrap:wrap;gap:14px;padding:20px 22px;background:${TEAL};color:#fff">
  <div style="flex:1 1 100px;text-align:center"><p style="margin:0;font-family:${DISPLAY};font-size:clamp(19px,5.5vw,22px)">4.9★</p><p style="margin:3px 0 0;font-size:8px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;color:rgba(255,255,255,0.6)">Google reviews</p></div>
  <div style="flex:1 1 100px;text-align:center"><p style="margin:0;font-family:${DISPLAY};font-size:clamp(19px,5.5vw,22px)">Same day</p><p style="margin:3px 0 0;font-size:8px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;color:rgba(255,255,255,0.6)">Urgent care</p></div>
  <div style="flex:1 1 100px;text-align:center"><p style="margin:0;font-family:${DISPLAY};font-size:clamp(19px,5.5vw,22px)">14 yrs</p><p style="margin:3px 0 0;font-size:8px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;color:rgba(255,255,255,0.6)">In the neighbourhood</p></div>
</section>

<section id="services" style="padding:clamp(28px,7vw,40px) 20px;background:${CREAM}">
  <h2 style="margin:0;font-family:${DISPLAY};font-size:clamp(20px,6vw,25px);letter-spacing:-0.03em;color:${INK}">What we do</h2>
  <p style="margin:7px 0 16px;font-size:11.5px;line-height:1.65;color:${MUTED}">From routine check-ups to the 2am worry — call us first.</p>
  <div style="display:flex;flex-wrap:wrap;gap:10px">${services}</div>
</section>

<section id="team" style="display:flex;flex-wrap:wrap;gap:0;background:#FFF0EA;border-top:1px solid ${LINE};border-bottom:1px solid ${LINE}">
  <div style="flex:1 1 240px;min-height:270px;overflow:hidden">${img('photo-1628009368231-7bb7cfcb0def', 'Vet holding a cat', 800)}</div>
  <div style="flex:1 1 250px;padding:clamp(24px,7vw,36px) 22px">
    <p style="margin:0;font-size:8.5px;font-weight:800;letter-spacing:0.2em;text-transform:uppercase;color:${CORAL}">The team</p>
    <h2 style="margin:11px 0 0;font-family:${DISPLAY};font-size:clamp(21px,6vw,26px);line-height:1.14;letter-spacing:-0.03em;color:${INK}">Two vets. Zero rush.</h2>
    <p style="margin:12px 0 0;font-size:11.5px;line-height:1.75;color:${MUTED}">Dr Anele and Dr Rob have worked together for nine years. Appointments are thirty minutes as standard, because most animals need ten to stop hiding.</p>
    <div style="display:flex;flex-wrap:wrap;gap:16px;margin-top:18px">
      <div style="display:flex;align-items:center;gap:8px">
        ${avatar('photo-1559839734-2b71ea197ec2', 'Dr Anele Mahlangu', 38)}
        <div><p style="margin:0;font-size:11px;font-weight:700;color:${INK}">Dr Anele Mahlangu</p><p style="margin:2px 0 0;font-size:9px;color:${MUTED}">Internal medicine</p></div>
      </div>
      <div style="display:flex;align-items:center;gap:8px">
        ${avatar('photo-1612349317150-e413f6a5b16d', 'Dr Rob de Wet', 38)}
        <div><p style="margin:0;font-size:11px;font-weight:700;color:${INK}">Dr Rob de Wet</p><p style="margin:2px 0 0;font-size:9px;color:${MUTED}">Surgery &amp; dentistry</p></div>
      </div>
    </div>
  </div>
</section>

<section style="padding:clamp(26px,7vw,36px) 22px;background:${CREAM};text-align:center">
  <p style="margin:0 auto;max-width:420px;font-family:${DISPLAY};font-size:clamp(16px,5vw,20px);line-height:1.5;letter-spacing:-0.01em;color:${INK}">“Our cat hates cars, so they came to us. He was purring by the end of the check-up.”</p>
  <p style="margin:12px 0 0;font-size:8.5px;font-weight:800;letter-spacing:0.18em;text-transform:uppercase;color:${MUTED}">Megan &amp; Miso · Gardens</p>
</section>

<section style="display:flex;flex-wrap:wrap;gap:8px;padding:0 20px 26px;background:${CREAM}">
  <div style="flex:1 1 130px;height:160px;border-radius:14px;overflow:hidden">${img('photo-1516734212186-a967f81ad0d7', 'Cat at the clinic', 500)}</div>
  <div style="flex:1 1 130px;height:160px;border-radius:14px;overflow:hidden">${img('photo-1552053831-71594a27632d', 'Golden retriever smiling', 500)}</div>
  <div style="flex:1 1 130px;height:160px;border-radius:14px;overflow:hidden">${img('photo-1583337130417-3346a1be7dee', 'Dog waiting with owner', 500)}</div>
</section>

<section id="book" style="display:flex;flex-wrap:wrap;gap:16px;padding:clamp(26px,7vw,38px) 20px;background:${INK};color:${CREAM}">
  <div style="flex:1 1 210px">
    <p style="margin:0;font-size:8.5px;font-weight:800;letter-spacing:0.2em;text-transform:uppercase;color:${CORAL}">Appointments</p>
    <h2 style="margin:11px 0 0;font-family:${DISPLAY};font-size:clamp(21px,6vw,26px);line-height:1.14;letter-spacing:-0.03em">Let’s meet your pet.</h2>
    <p style="margin:12px 0 0;font-size:11.5px;line-height:1.75;color:rgba(255,249,242,0.65)">Consultations R650, including a written plan and follow-up message. Urgent cases: phone us and come straight in.</p>
    <p style="margin:16px 0 0;font-size:10.5px;line-height:1.85;color:rgba(255,249,242,0.5)">8 Kloof Street, Gardens<br/>+27 21 555 0188<br/>hello@petalvet.co.za</p>
  </div>
  <form style="flex:1 1 250px;padding:18px;border-radius:16px;background:rgba(255,255,255,0.07);border:1px solid rgba(255,249,242,0.16)">
    <label style="display:block;font-size:8px;font-weight:800;letter-spacing:0.14em;text-transform:uppercase;color:rgba(255,249,242,0.55)">Your name</label>
    <input type="text" placeholder="Full name" style="width:100%;margin:6px 0 12px;padding:11px 12px;border:1px solid rgba(255,249,242,0.22);border-radius:9px;background:rgba(255,255,255,0.08);color:${CREAM};font-size:12px;font-family:${FONT}" />
    <div style="display:flex;gap:9px">
      <div style="flex:1 1 0">
        <label style="display:block;font-size:8px;font-weight:800;letter-spacing:0.14em;text-transform:uppercase;color:rgba(255,249,242,0.55)">Pet’s name</label>
        <input type="text" placeholder="Miso" style="width:100%;margin:6px 0 0;padding:11px 12px;border:1px solid rgba(255,249,242,0.22);border-radius:9px;background:rgba(255,255,255,0.08);color:${CREAM};font-size:12px;font-family:${FONT}" />
      </div>
      <div style="flex:1 1 0">
        <label style="display:block;font-size:8px;font-weight:800;letter-spacing:0.14em;text-transform:uppercase;color:rgba(255,249,242,0.55)">Animal</label>
        <select style="width:100%;margin:6px 0 0;padding:11px 10px;border:1px solid rgba(255,249,242,0.22);border-radius:9px;background:#4A3C35;color:${CREAM};font-size:11px;font-family:${FONT}">
          <option>Dog</option><option>Cat</option><option>Other</option>
        </select>
      </div>
    </div>
    <label style="display:block;margin-top:12px;font-size:8px;font-weight:800;letter-spacing:0.14em;text-transform:uppercase;color:rgba(255,249,242,0.55)">What’s going on?</label>
    <textarea rows="2" placeholder="A short note…" style="width:100%;margin:6px 0 0;padding:11px 12px;border:1px solid rgba(255,249,242,0.22);border-radius:9px;background:rgba(255,255,255,0.08);color:${CREAM};font-size:12px;font-family:${FONT};resize:vertical"></textarea>
    <button type="submit" style="width:100%;margin-top:13px;padding:12px;border:0;border-radius:9px;background:${CORAL};color:#fff;font-size:10.5px;font-weight:800;cursor:pointer">Request appointment</button>
  </form>
</section>

<footer style="padding:20px;background:#2C231F;text-align:center">
  <strong style="font-family:${DISPLAY};font-size:12px;color:${CREAM}">Petal Veterinary Clinic</strong>
  <p style="margin:6px 0 0;font-size:9px;letter-spacing:0.06em;color:rgba(255,249,242,0.4)">Gardens, Cape Town · Mon–Sat · © 2026</p>
</footer>`,
  css: baseCss(CREAM),
};

export default petal;
