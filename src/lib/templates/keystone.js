import { baseCss, FONT, SERIF, img } from './shared';

const NAVY = '#0F1E33';
const CREAM = '#F5F2EA';
const GOLD = '#B08D57';
const MUTED = '#6A6A64';
const LINE = '#E0DACD';

const practices = [
  { icon: '⚖', name: 'Corporate law', note: 'M&amp;A, shareholder agreements, governance.' },
  { icon: '🏛', name: 'Litigation', note: 'Commercial disputes in every major court.' },
  { icon: '🏠', name: 'Property', note: 'Developments, leases and sectional titles.' },
  { icon: '👥', name: 'Family &amp; estates', note: 'Wills, trusts and succession planning.' },
]
  .map(
    (practice) => `
    <article style="flex:1 1 140px;min-width:0;padding:17px;border-radius:3px;border:1px solid ${LINE};background:#FFFDF8">
      <span style="font-size:16px">${practice.icon}</span>
      <h3 style="margin:9px 0 0;font-family:${SERIF};font-size:14.5px;font-weight:600;color:${NAVY}">${practice.name}</h3>
      <p style="margin:5px 0 0;font-size:11px;line-height:1.6;color:${MUTED}">${practice.note}</p>
    </article>`
  )
  .join('');

const team = [
  { photo: 'photo-1560250097-0b93528c311a', name: 'Adrian Vos', role: 'Managing partner' },
  { photo: 'photo-1573496359142-b8d87734a5a2', name: 'Naledi Khumalo', role: 'Corporate &amp; M&amp;A' },
  { photo: 'photo-1507003211169-0a1dd7228f2d', name: 'Daniel Pretorius', role: 'Litigation' },
]
  .map(
    (member) => `
    <figure style="flex:1 1 120px;margin:0;min-width:0">
      <div style="height:160px;border-radius:3px;overflow:hidden;background:#DDD6C8">${img(member.photo, member.name, 500)}</div>
      <figcaption style="margin-top:9px">
        <p style="margin:0;font-family:${SERIF};font-size:13px;font-weight:600;color:${NAVY}">${member.name}</p>
        <p style="margin:2px 0 0;font-size:8.5px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;color:${GOLD}">${member.role}</p>
      </figcaption>
    </figure>`
  )
  .join('');

const keystone = {
  id: 'keystone',
  name: 'Keystone',
  tagline: 'Law firm',
  category: 'Legal',
  accent: GOLD,
  accentSoft: '#F0E8DA',
  preview: 'linear-gradient(135deg,#0F1E33 0%,#28405E 55%,#B08D57 135%)',
  html: `
<header style="display:flex;align-items:center;justify-content:space-between;gap:12px;padding:16px 22px;background:${NAVY};border-bottom:1px solid rgba(245,242,234,0.12)">
  <div style="display:flex;align-items:center;gap:9px">
    <span style="display:grid;place-items:center;width:27px;height:27px;border:1px solid ${GOLD};color:${GOLD};font-family:${SERIF};font-size:13px">K</span>
    <strong style="font-family:${SERIF};font-size:16px;font-weight:500;letter-spacing:0.16em;color:${CREAM}">KEYSTONE</strong>
  </div>
  <nav style="display:inline-flex;gap:15px;font-size:9.5px;font-weight:700;letter-spacing:0.13em;text-transform:uppercase;color:rgba(245,242,234,0.6)">
    <a href="#practice" style="color:inherit;text-decoration:none">Practice</a>
    <a href="#people" style="color:inherit;text-decoration:none">People</a>
    <a href="#contact" style="color:inherit;text-decoration:none">Contact</a>
  </nav>
  <a href="#contact" style="padding:10px 18px;border:1px solid ${GOLD};color:${GOLD};font-size:9px;font-weight:800;letter-spacing:0.14em;text-transform:uppercase;text-decoration:none;white-space:nowrap">Consultation</a>
</header>

<section style="display:flex;flex-wrap:wrap;gap:0;background:${NAVY}">
  <div style="flex:1 1 270px;padding:clamp(30px,8vw,48px) 22px;color:${CREAM}">
    <p style="margin:0;font-size:8.5px;font-weight:800;letter-spacing:0.24em;text-transform:uppercase;color:${GOLD}">Attorneys · Cape Town · Est. 1994</p>
    <h1 style="margin:15px 0 0;font-family:${SERIF};font-size:clamp(29px,8vw,42px);line-height:1.04;font-weight:500;letter-spacing:-0.01em">Counsel that<br/>holds up.</h1>
    <p style="margin:14px 0 0;max-width:330px;font-size:12.5px;line-height:1.75;color:rgba(245,242,234,0.68)">Thirty years of commercial, property and family law — delivered by partners who answer their own phones.</p>
    <div style="display:flex;flex-wrap:wrap;gap:9px;margin-top:22px">
      <a href="#contact" style="padding:13px 24px;border-radius:2px;background:${GOLD};color:${NAVY};font-size:9.5px;font-weight:800;letter-spacing:0.14em;text-transform:uppercase;text-decoration:none">Request a consultation</a>
      <a href="#practice" style="padding:13px 24px;border-radius:2px;border:1px solid rgba(245,242,234,0.28);color:${CREAM};font-size:9.5px;font-weight:800;letter-spacing:0.14em;text-transform:uppercase;text-decoration:none">Our practice</a>
    </div>
    <div style="display:flex;flex-wrap:wrap;gap:20px;margin-top:28px;padding-top:16px;border-top:1px solid rgba(245,242,234,0.12)">
      <div><p style="margin:0;font-family:${SERIF};font-size:18px;color:${CREAM}">30</p><p style="margin:2px 0 0;font-size:8px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;color:rgba(245,242,234,0.4)">Years</p></div>
      <div><p style="margin:0;font-family:${SERIF};font-size:18px;color:${CREAM}">1,400+</p><p style="margin:2px 0 0;font-size:8px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;color:rgba(245,242,234,0.4)">Matters closed</p></div>
      <div><p style="margin:0;font-family:${SERIF};font-size:18px;color:${CREAM}">9</p><p style="margin:2px 0 0;font-size:8px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;color:rgba(245,242,234,0.4)">Partners</p></div>
    </div>
  </div>
  <div style="flex:1 1 240px;min-height:360px;overflow:hidden">${img('photo-1589829545856-d10d557cf95f', 'Law library and counsel table', 900)}</div>
</section>

<section style="padding:14px 22px;background:${GOLD};color:${NAVY};text-align:center">
  <p style="margin:0;font-size:9px;font-weight:800;letter-spacing:0.2em;text-transform:uppercase">Legal 500 ranked · B-BBEE Level 2 · Law Society of South Africa</p>
</section>

<section id="practice" style="padding:clamp(28px,7vw,40px) 22px;background:${CREAM}">
  <div style="display:flex;align-items:baseline;justify-content:space-between;gap:10px">
    <h2 style="margin:0;font-family:${SERIF};font-size:clamp(21px,6vw,26px);font-weight:500;color:${NAVY}">Our practice</h2>
    <span style="font-size:8.5px;font-weight:800;letter-spacing:0.14em;text-transform:uppercase;color:${GOLD}">Four disciplines</span>
  </div>
  <p style="margin:8px 0 16px;font-size:11.5px;line-height:1.65;color:${MUTED}">Each matter is led by a partner from first instruction to final signature.</p>
  <div style="display:flex;flex-wrap:wrap;gap:10px">${practices}</div>
</section>

<section id="people" style="padding:8px 22px clamp(28px,7vw,38px);background:${CREAM}">
  <h2 style="margin:0 0 14px;font-family:${SERIF};font-size:clamp(20px,6vw,25px);font-weight:500;color:${NAVY}">The people you’ll work with</h2>
  <div style="display:flex;flex-wrap:wrap;gap:12px">${team}</div>
</section>

<section style="padding:clamp(26px,7vw,36px) 22px;background:#EAE4D7;text-align:center">
  <p style="margin:0 auto;max-width:440px;font-family:${SERIF};font-size:clamp(17px,5vw,21px);line-height:1.5;font-style:italic;color:${NAVY}">“They closed a nine-party shareholder restructure in six weeks — and explained every clause in plain language.”</p>
  <p style="margin:12px 0 0;font-size:8.5px;font-weight:800;letter-spacing:0.18em;text-transform:uppercase;color:${MUTED}">Director · listed property group</p>
</section>

<section id="contact" style="display:flex;flex-wrap:wrap;gap:18px;padding:clamp(26px,7vw,38px) 22px;background:${NAVY};color:${CREAM}">
  <div style="flex:1 1 210px">
    <p style="margin:0;font-size:8.5px;font-weight:800;letter-spacing:0.2em;text-transform:uppercase;color:${GOLD}">Consultation</p>
    <h2 style="margin:11px 0 0;font-family:${SERIF};font-size:clamp(21px,6vw,26px);line-height:1.14;font-weight:500">Tell us the matter.</h2>
    <p style="margin:12px 0 0;font-size:11.5px;line-height:1.75;color:rgba(245,242,234,0.62)">First consultation is 45 minutes, no obligation. We’ll tell you honestly whether you need us.</p>
    <p style="margin:16px 0 0;font-size:10.5px;line-height:1.85;color:rgba(245,242,234,0.5)">18 Thibault Square, Cape Town<br/>+27 21 555 0192<br/>counsel@keystone.law</p>
  </div>
  <form style="flex:1 1 250px;padding:18px;border:1px solid rgba(245,242,234,0.16);border-radius:3px;background:rgba(255,255,255,0.03)">
    <label style="display:block;font-size:8px;font-weight:800;letter-spacing:0.14em;text-transform:uppercase;color:rgba(245,242,234,0.45)">Name</label>
    <input type="text" placeholder="Full name" style="width:100%;margin:6px 0 12px;padding:11px 12px;border:1px solid rgba(245,242,234,0.2);border-radius:2px;background:rgba(255,255,255,0.05);color:${CREAM};font-size:12px;font-family:${FONT}" />
    <label style="display:block;font-size:8px;font-weight:800;letter-spacing:0.14em;text-transform:uppercase;color:rgba(245,242,234,0.45)">Email</label>
    <input type="email" placeholder="you@company.co.za" style="width:100%;margin:6px 0 12px;padding:11px 12px;border:1px solid rgba(245,242,234,0.2);border-radius:2px;background:rgba(255,255,255,0.05);color:${CREAM};font-size:12px;font-family:${FONT}" />
    <label style="display:block;font-size:8px;font-weight:800;letter-spacing:0.14em;text-transform:uppercase;color:rgba(245,242,234,0.45)">How can we help?</label>
    <textarea rows="3" placeholder="A short summary of the matter…" style="width:100%;margin:6px 0 0;padding:11px 12px;border:1px solid rgba(245,242,234,0.2);border-radius:2px;background:rgba(255,255,255,0.05);color:${CREAM};font-size:12px;font-family:${FONT};resize:vertical"></textarea>
    <button type="submit" style="width:100%;margin-top:13px;padding:12px;border:0;border-radius:2px;background:${GOLD};color:${NAVY};font-size:9.5px;font-weight:800;letter-spacing:0.14em;text-transform:uppercase;cursor:pointer">Request consultation</button>
  </form>
</section>

<footer style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;padding:18px 22px;background:#0A1523">
  <strong style="font-family:${SERIF};font-size:11px;letter-spacing:0.16em;color:rgba(245,242,234,0.65)">KEYSTONE ATTORNEYS</strong>
  <span style="font-size:9px;letter-spacing:0.06em;color:rgba(245,242,234,0.35)">© 2026 · Cape Town · Terms · Privacy</span>
</footer>`,
  css: baseCss(CREAM),
};

export default keystone;
