import { baseCss, DISPLAY, avatar, img } from './shared';

const NIGHT = '#0B0B0C';
const CREAM = '#F6F1E7';
const FLAME = '#FF4D2E';
const MUTED = '#8C8C93';

const classes = [
  { photo: 'photo-1544367567-0f2fcb009e0b', name: 'Mobility Flow', time: '06:00 · 45 min', level: 'All levels', spots: '4 spots left' },
  { photo: 'photo-1571019613454-1cb2f99b2d8b', name: 'Iron Strength', time: '07:30 · 60 min', level: 'Intermediate', spots: '2 spots left' },
  { photo: 'photo-1517836357463-d25dfeac3438', name: 'HIIT 45', time: '18:00 · 45 min', level: 'Advanced', spots: 'Waitlist' },
]
  .map(
    (item) => `
    <article style="flex:1 1 150px;min-width:0;border-radius:18px;overflow:hidden;background:#141416;border:1px solid rgba(255,255,255,0.08)">
      <div style="position:relative;height:165px">
        ${img(item.photo, item.name, 600)}
        <div style="position:absolute;inset:0;background:linear-gradient(180deg,transparent 45%,rgba(11,11,12,0.85) 100%)"></div>
        <span style="position:absolute;top:9px;left:9px;padding:4px 8px;border-radius:999px;background:rgba(11,11,12,0.72);font-size:8.5px;font-weight:800;letter-spacing:0.08em;text-transform:uppercase;color:#fff">${item.level}</span>
        <div style="position:absolute;left:11px;right:11px;bottom:10px">
          <p style="margin:0;font-family:${DISPLAY};font-size:14px;font-weight:700;color:#fff">${item.name}</p>
          <p style="margin:2px 0 0;font-size:9.5px;color:rgba(255,255,255,0.65)">${item.time}</p>
        </div>
      </div>
      <div style="display:flex;align-items:center;justify-content:space-between;padding:10px 11px">
        <span style="font-size:9.5px;font-weight:700;color:${item.spots === 'Waitlist' ? MUTED : '#7EE787'}">${item.spots}</span>
        <span style="font-size:9px;font-weight:800;letter-spacing:0.1em;text-transform:uppercase;color:${FLAME}">Book →</span>
      </div>
    </article>`
  )
  .join('');

const trainers = [
  { photo: 'photo-1506794778202-cad84cf45f1d', name: 'Marco Silva', role: 'Strength & conditioning' },
  { photo: 'photo-1534528741775-53994a69daeb', name: 'Naledi Dube', role: 'Mobility & breathwork' },
  { photo: 'photo-1500648767791-00dcc994a43e', name: 'Jonas Reiter', role: 'HIIT & endurance' },
]
  .map(
    (coach) => `
    <figure style="flex:1 1 110px;margin:0;min-width:0">
      <div style="height:150px;border-radius:16px;overflow:hidden;background:#1A1A1C">${img(coach.photo, coach.name, 500)}</div>
      <figcaption style="margin-top:9px">
        <p style="margin:0;font-family:${DISPLAY};font-size:12.5px;font-weight:700;color:${CREAM}">${coach.name}</p>
        <p style="margin:2px 0 0;font-size:9.5px;line-height:1.4;color:${MUTED}">${coach.role}</p>
      </figcaption>
    </figure>`
  )
  .join('');

const pulse = {
  id: 'pulse',
  name: 'Pulse',
  tagline: 'Fitness studio app',
  category: 'Wellness',
  accent: FLAME,
  accentSoft: '#2A1410',
  dark: true,
  preview: 'linear-gradient(135deg,#0B0B0C 0%,#241410 55%,#FF4D2E 135%)',
  html: `
<header style="display:flex;align-items:center;justify-content:space-between;gap:10px;padding:15px 18px;background:${NIGHT};color:${CREAM}">
  <strong style="font-family:${DISPLAY};font-size:18px;font-weight:700;letter-spacing:-0.02em">PULSE<span style="color:${FLAME}">.</span></strong>
  <nav style="display:inline-flex;gap:13px;font-size:10.5px;font-weight:700;letter-spacing:0.06em;text-transform:uppercase;color:rgba(246,241,231,0.65)">
    <a href="#" style="color:inherit;text-decoration:none">Classes</a>
    <a href="#" style="color:inherit;text-decoration:none">Coaches</a>
    <a href="#" style="color:inherit;text-decoration:none">Plans</a>
  </nav>
  <a href="#" style="padding:8px 14px;border-radius:999px;background:${FLAME};color:#fff;font-size:10px;font-weight:800;letter-spacing:0.08em;text-transform:uppercase;text-decoration:none;white-space:nowrap">Book</a>
</header>

<section style="position:relative;height:460px;overflow:hidden;background:#151517">
  ${img('photo-1518611012118-696072aa579a', 'Athlete training in the studio', 1200, 'position:absolute;inset:0;filter:grayscale(0.35) contrast(1.05);')}
  <div style="position:absolute;inset:0;background:linear-gradient(155deg,rgba(11,11,12,0.9) 0%,rgba(11,11,12,0.35) 42%,rgba(11,11,12,0.94) 100%)"></div>
  <div style="position:absolute;left:0;right:0;bottom:0;padding:26px 20px">
    <p style="margin:0;font-size:9.5px;font-weight:800;letter-spacing:0.24em;text-transform:uppercase;color:${FLAME}">Cape Town · Est. 2019</p>
    <h1 style="margin:12px 0 0;font-family:${DISPLAY};font-size:clamp(26px,8vw,44px);line-height:0.94;letter-spacing:-0.045em;color:${CREAM}">TRAIN<br/>LOUDER.</h1>
    <p style="margin:14px 0 0;max-width:290px;font-size:12.5px;line-height:1.65;color:rgba(246,241,231,0.72)">Strength, HIIT and mobility in one unapologetic room. Coached sessions, capped at twelve people.</p>
    <div style="display:flex;flex-wrap:wrap;gap:9px;margin-top:20px">
      <a href="#" style="padding:13px 22px;border-radius:8px;background:${FLAME};color:#fff;font-size:11px;font-weight:800;letter-spacing:0.1em;text-transform:uppercase;text-decoration:none">Claim a free week</a>
      <a href="#" style="padding:13px 22px;border-radius:8px;border:1px solid rgba(246,241,231,0.28);color:${CREAM};font-size:11px;font-weight:800;letter-spacing:0.1em;text-transform:uppercase;text-decoration:none">See the timetable</a>
    </div>
  </div>
</section>

<section style="display:flex;flex-wrap:wrap;gap:12px;padding:20px 18px;background:${CREAM}">
  <div style="flex:1 1 90px;text-align:center;border-right:1px solid #DED5C6"><p style="margin:0;font-family:${DISPLAY};font-size:clamp(20px,6vw,22px);color:${NIGHT}">450+</p><p style="margin:3px 0 0;font-size:8.5px;font-weight:800;letter-spacing:0.1em;text-transform:uppercase;color:#7A7266">Members</p></div>
  <div style="flex:1 1 90px;text-align:center;border-right:1px solid #DED5C6"><p style="margin:0;font-family:${DISPLAY};font-size:clamp(20px,6vw,22px);color:${NIGHT}">24</p><p style="margin:3px 0 0;font-size:8.5px;font-weight:800;letter-spacing:0.1em;text-transform:uppercase;color:#7A7266">Classes / week</p></div>
  <div style="flex:1 1 90px;text-align:center"><p style="margin:0;font-family:${DISPLAY};font-size:clamp(20px,6vw,22px);color:${NIGHT}">4.9</p><p style="margin:3px 0 0;font-size:8.5px;font-weight:800;letter-spacing:0.1em;text-transform:uppercase;color:#7A7266">Member rating</p></div>
</section>

<section style="padding:24px 18px;background:${NIGHT}">
  <div style="display:flex;align-items:baseline;justify-content:space-between;gap:10px">
    <h2 style="margin:0;font-family:${DISPLAY};font-size:21px;letter-spacing:-0.03em;color:${CREAM}">Tomorrow’s sessions</h2>
    <span style="font-size:9px;font-weight:800;letter-spacing:0.12em;text-transform:uppercase;color:${FLAME}">Live</span>
  </div>
  <p style="margin:6px 0 14px;font-size:11.5px;line-height:1.6;color:${MUTED}">Twelve spots per class. Book in the app, cancel free until an hour before.</p>
  <div style="display:flex;flex-wrap:wrap;gap:10px">${classes}</div>
</section>

<section style="padding:8px 18px 26px;background:${NIGHT}">
  <h2 style="margin:0 0 14px;font-family:${DISPLAY};font-size:20px;letter-spacing:-0.03em;color:${CREAM}">The coaches</h2>
  <div style="display:flex;flex-wrap:wrap;gap:10px">${trainers}</div>
</section>

<section style="padding:26px 18px;background:${CREAM}">
  <p style="margin:0;font-size:9px;font-weight:800;letter-spacing:0.2em;text-transform:uppercase;color:${FLAME}">Membership</p>
  <h2 style="margin:10px 0 0;font-family:${DISPLAY};font-size:clamp(20px,6vw,24px);line-height:1.1;letter-spacing:-0.035em;color:${NIGHT}">Pay for the work,<br/>not the foyer.</h2>
  <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px;margin-top:16px">
    <article style="padding:16px;border-radius:16px;border:1px solid #DED5C6;background:#fff">
      <p style="margin:0;font-size:9.5px;font-weight:800;letter-spacing:0.1em;text-transform:uppercase;color:#7A7266">Flex</p>
      <p style="margin:8px 0 0;font-family:${DISPLAY};font-size:clamp(20px,6vw,24px);color:${NIGHT}">R290<span style="font-size:11px;font-weight:600;color:#7A7266"> /mo</span></p>
      <p style="margin:10px 0 0;font-size:11px;line-height:1.85;color:#5E574D">✓ 8 sessions<br/>✓ All class types<br/>✓ App booking</p>
      <a href="#" style="display:block;margin-top:12px;padding:10px;border-radius:9px;border:1px solid ${NIGHT};color:${NIGHT};font-size:10.5px;font-weight:800;letter-spacing:0.08em;text-transform:uppercase;text-align:center;text-decoration:none">Choose Flex</a>
    </article>
    <article style="padding:16px;border-radius:16px;background:${NIGHT};color:${CREAM};box-shadow:0 26px 50px -32px rgba(0,0,0,0.8)">
      <div style="display:flex;align-items:center;justify-content:space-between">
        <p style="margin:0;font-size:9.5px;font-weight:800;letter-spacing:0.1em;text-transform:uppercase;color:rgba(246,241,231,0.6)">Unlimited</p>
        <span style="padding:3px 7px;border-radius:999px;background:${FLAME};font-size:7.5px;font-weight:800;letter-spacing:0.08em;text-transform:uppercase">Best value</span>
      </div>
      <p style="margin:8px 0 0;font-family:${DISPLAY};font-size:clamp(20px,6vw,24px)">R590<span style="font-size:11px;font-weight:600;color:rgba(246,241,231,0.55)"> /mo</span></p>
      <p style="margin:10px 0 0;font-size:11px;line-height:1.85;color:rgba(246,241,231,0.72)">✓ Unlimited classes<br/>✓ 1 PT session / mo<br/>✓ Guest pass monthly</p>
      <a href="#" style="display:block;margin-top:12px;padding:10px;border-radius:9px;background:${FLAME};color:#fff;font-size:10.5px;font-weight:800;letter-spacing:0.08em;text-transform:uppercase;text-align:center;text-decoration:none">Go unlimited</a>
    </article>
  </div>
</section>

<section style="position:relative;height:250px;overflow:hidden;background:#151517">
  ${img('photo-1571019613454-1cb2f99b2d8b', 'Members training together', 1000, 'position:absolute;inset:0;')}
  <div style="position:absolute;inset:0;background:linear-gradient(180deg,rgba(11,11,12,0.35),rgba(11,11,12,0.92))"></div>
  <div style="position:absolute;left:0;right:0;bottom:0;padding:20px 20px 24px;color:${CREAM}">
    <div style="display:flex;align-items:center;gap:8px">
      ${avatar('photo-1494790108377-be9c29b29330', 'Member', 30)}${avatar('photo-1500648767791-00dcc994a43e', 'Member', 30)}${avatar('photo-1534528741775-53994a69daeb', 'Member', 30)}
    </div>
    <p style="margin:10px 0 0;font-family:${DISPLAY};font-size:15px;line-height:1.5">“Six months in and I still look forward to 6am. That has never happened before.”</p>
    <p style="margin:6px 0 0;font-size:9.5px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;color:${FLAME}">Thandi · member since 2025</p>
  </div>
</section>

<section style="padding:26px 18px 30px;background:${NIGHT};text-align:center">
  <h2 style="margin:0;font-family:${DISPLAY};font-size:clamp(20px,6vw,23px);letter-spacing:-0.03em;color:${CREAM}">Your first week is on us.</h2>
  <p style="margin:8px auto 0;max-width:270px;font-size:11.5px;line-height:1.6;color:${MUTED}">Seven days, every class, no card. Just show up.</p>
  <a href="#" style="display:inline-block;margin-top:16px;padding:13px 26px;border-radius:8px;background:${FLAME};color:#fff;font-size:11px;font-weight:800;letter-spacing:0.12em;text-transform:uppercase;text-decoration:none">Start free week</a>
</section>

<footer style="padding:18px;background:#08080A;text-align:center;border-top:1px solid rgba(255,255,255,0.07)">
  <p style="margin:0;font-size:9.5px;letter-spacing:0.08em;color:rgba(246,241,231,0.4)">PULSE STUDIO · 4 Bree Street, Cape Town · © 2026</p>
</footer>`,
  css: baseCss(NIGHT),
};

export default pulse;
