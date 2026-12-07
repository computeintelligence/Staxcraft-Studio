import { baseCss, DISPLAY, img } from './shared';

const BG = '#09090F';
const CREAM = '#F4F4F8';
const VIOLET = '#8B5CF6';
const CYAN = '#22D3EE';
const MUTED = 'rgba(244,244,248,0.6)';
const BORDER = 'rgba(244,244,248,0.1)';

const orbit = {
  id: 'orbit',
  name: 'Orbit',
  tagline: 'Mobile app launch',
  category: 'Mobile app',
  accent: VIOLET,
  accentSoft: '#1C1533',
  dark: true,
  preview: 'linear-gradient(135deg,#09090F 0%,#241B4A 50%,#8B5CF6 105%,#22D3EE 150%)',
  html: `
<header style="display:flex;align-items:center;justify-content:space-between;gap:12px;padding:15px 20px;background:rgba(9,9,15,0.9);border-bottom:1px solid ${BORDER}">
  <div style="display:flex;align-items:center;gap:8px">
    <span style="display:grid;place-items:center;width:27px;height:27px;border-radius:999px;background:linear-gradient(135deg,${VIOLET},${CYAN});color:#09090F;font-size:12px;font-weight:800">◎</span>
    <strong style="font-family:${DISPLAY};font-size:16px;letter-spacing:-0.02em;color:${CREAM}">Orbit</strong>
  </div>
  <nav style="display:inline-flex;gap:14px;font-size:10.5px;font-weight:600;color:${MUTED}">
    <a href="#features" style="color:inherit;text-decoration:none">Features</a>
    <a href="#reviews" style="color:inherit;text-decoration:none">Reviews</a>
    <a href="#get" style="color:inherit;text-decoration:none">Pricing</a>
  </nav>
  <a href="#get" style="padding:9px 16px;border-radius:999px;background:${CREAM};color:${BG};font-size:9.5px;font-weight:800;letter-spacing:0.08em;text-transform:uppercase;text-decoration:none;white-space:nowrap">Get the app</a>
</header>

<section style="padding:clamp(32px,8vw,52px) 20px clamp(26px,7vw,36px);background:${BG};background-image:radial-gradient(75% 55% at 50% 0%,rgba(139,92,246,0.32),transparent 62%),radial-gradient(50% 40% at 85% 25%,rgba(34,211,238,0.14),transparent 70%);text-align:center">
  <span style="display:inline-flex;align-items:center;gap:6px;padding:5px 12px;border-radius:999px;border:1px solid rgba(139,92,246,0.4);background:rgba(139,92,246,0.14);font-size:8.5px;font-weight:800;letter-spacing:0.12em;text-transform:uppercase;color:#C4B5FD">Now on iOS &amp; Android</span>
  <h1 style="margin:16px auto 0;max-width:520px;font-family:${DISPLAY};font-size:clamp(30px,9vw,48px);line-height:1.02;letter-spacing:-0.05em;color:${CREAM}">Your money,<br/><span style="background:linear-gradient(100deg,${VIOLET},${CYAN});-webkit-background-clip:text;background-clip:text;color:transparent">in orbit.</span></h1>
  <p style="margin:14px auto 0;max-width:350px;font-size:13px;line-height:1.7;color:${MUTED}">One calm app for spending, saving and splitting — with a forecast that actually knows what’s coming.</p>
  <div style="display:flex;flex-wrap:wrap;gap:9px;justify-content:center;margin-top:22px">
    <a href="#" style="padding:13px 22px;border-radius:12px;background:${CREAM};color:${BG};font-size:11.5px;font-weight:800;text-decoration:none">Download for iOS</a>
    <a href="#" style="padding:13px 22px;border-radius:12px;border:1px solid ${BORDER};background:rgba(255,255,255,0.04);color:${CREAM};font-size:11.5px;font-weight:700;text-decoration:none">Get it on Android</a>
  </div>

  <div style="margin:32px auto 0;max-width:290px;border-radius:34px;border:1px solid rgba(244,244,248,0.16);background:linear-gradient(180deg,#16131F,#0C0B12);padding:10px;box-shadow:0 50px 90px -50px rgba(139,92,246,0.8)">
    <div style="border-radius:26px;background:#121019;padding:16px;text-align:left">
      <div style="display:flex;align-items:center;justify-content:space-between">
        <span style="font-size:8.5px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;color:rgba(244,244,248,0.4)">Available</span>
        <span style="width:20px;height:20px;border-radius:999px;background:linear-gradient(135deg,${VIOLET},${CYAN})"></span>
      </div>
      <p style="margin:8px 0 0;font-family:${DISPLAY};font-size:26px;letter-spacing:-0.03em;color:${CREAM}">R42,180<span style="font-size:12px;color:rgba(244,244,248,0.4)">.50</span></p>
      <p style="margin:3px 0 0;font-size:9.5px;color:#5EEAD4">▲ R2,140 this month</p>
      <div style="display:flex;align-items:flex-end;gap:4px;height:52px;margin-top:14px">
        <span style="flex:1;height:38%;border-radius:3px;background:rgba(139,92,246,0.4)"></span>
        <span style="flex:1;height:56%;border-radius:3px;background:rgba(139,92,246,0.5)"></span>
        <span style="flex:1;height:44%;border-radius:3px;background:rgba(139,92,246,0.45)"></span>
        <span style="flex:1;height:72%;border-radius:3px;background:rgba(139,92,246,0.65)"></span>
        <span style="flex:1;height:60%;border-radius:3px;background:rgba(139,92,246,0.6)"></span>
        <span style="flex:1;height:88%;border-radius:3px;background:${VIOLET}"></span>
        <span style="flex:1;height:70%;border-radius:3px;background:${CYAN}"></span>
      </div>
      <div style="margin-top:14px;padding:10px;border-radius:12px;background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.06)">
        <p style="margin:0;font-size:9px;font-weight:700;color:${CREAM}">Split with Thandi</p>
        <p style="margin:3px 0 0;font-size:8.5px;color:rgba(244,244,248,0.45)">Dinner · R680 → R340 each</p>
      </div>
      <div style="display:flex;gap:6px;margin-top:10px">
        <span style="flex:1;padding:8px;border-radius:9px;background:rgba(139,92,246,0.16);border:1px solid rgba(139,92,246,0.3);font-size:8.5px;font-weight:700;color:#C4B5FD;text-align:center">Send</span>
        <span style="flex:1;padding:8px;border-radius:9px;background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.07);font-size:8.5px;font-weight:700;color:rgba(244,244,248,0.6);text-align:center">Save</span>
      </div>
    </div>
  </div>
</section>

<section id="features" style="padding:clamp(26px,7vw,38px) 20px;background:${BG}">
  <p style="margin:0;font-size:9px;font-weight:800;letter-spacing:0.16em;text-transform:uppercase;color:${VIOLET}">Why Orbit</p>
  <h2 style="margin:10px 0 0;font-family:${DISPLAY};font-size:clamp(20px,6vw,25px);line-height:1.12;letter-spacing:-0.035em;color:${CREAM}">Less admin. More clarity.</h2>
  <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin-top:18px">
    <article style="padding:16px;border-radius:16px;border:1px solid ${BORDER};background:rgba(255,255,255,0.035)">
      <span style="display:grid;place-items:center;width:32px;height:32px;border-radius:10px;background:rgba(139,92,246,0.18);color:#C4B5FD;font-size:14px">◎</span>
      <h3 style="margin:11px 0 0;font-size:13px;color:${CREAM}">Forecast, not guesswork</h3>
      <p style="margin:5px 0 0;font-size:11px;line-height:1.6;color:${MUTED}">See the next 30 days before they happen, including the subscriptions you forgot.</p>
    </article>
    <article style="padding:16px;border-radius:16px;border:1px solid ${BORDER};background:rgba(255,255,255,0.035)">
      <span style="display:grid;place-items:center;width:32px;height:32px;border-radius:10px;background:rgba(34,211,238,0.16);color:${CYAN};font-size:14px">⇄</span>
      <h3 style="margin:11px 0 0;font-size:13px;color:${CREAM}">Split anything</h3>
      <p style="margin:5px 0 0;font-size:11px;line-height:1.6;color:${MUTED}">Dinner, rent, road trips — one tap, no awkward reminders.</p>
    </article>
    <article style="padding:16px;border-radius:16px;border:1px solid ${BORDER};background:rgba(255,255,255,0.035)">
      <span style="display:grid;place-items:center;width:32px;height:32px;border-radius:10px;background:rgba(255,255,255,0.08);color:${CREAM};font-size:14px">◇</span>
      <h3 style="margin:11px 0 0;font-size:13px;color:${CREAM}">Quiet by default</h3>
      <p style="margin:5px 0 0;font-size:11px;line-height:1.6;color:${MUTED}">No streaks, no confetti. One weekly summary and the numbers when you need them.</p>
    </article>
  </div>
</section>

<section id="reviews" style="display:flex;flex-wrap:wrap;gap:12px;padding:20px;background:linear-gradient(100deg,rgba(139,92,246,0.16),rgba(34,211,238,0.1));border-top:1px solid ${BORDER};border-bottom:1px solid ${BORDER}">
  <div style="flex:1 1 100px;text-align:center"><p style="margin:0;font-family:${DISPLAY};font-size:clamp(19px,5.5vw,22px);color:${CREAM}">4.9</p><p style="margin:3px 0 0;font-size:8px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;color:rgba(244,244,248,0.45)">App Store</p></div>
  <div style="flex:1 1 100px;text-align:center"><p style="margin:0;font-family:${DISPLAY};font-size:clamp(19px,5.5vw,22px);color:${CREAM}">320k</p><p style="margin:3px 0 0;font-size:8px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;color:rgba(244,244,248,0.45)">Downloads</p></div>
  <div style="flex:1 1 100px;text-align:center"><p style="margin:0;font-family:${DISPLAY};font-size:clamp(19px,5.5vw,22px);color:${CREAM}">POPIA</p><p style="margin:3px 0 0;font-size:8px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;color:rgba(244,244,248,0.45)">Compliant</p></div>
</section>

<section style="padding:clamp(24px,7vw,34px) 20px;background:${BG}">
  <div style="display:flex;flex-wrap:wrap;gap:14px">
    <figure style="flex:1 1 200px;margin:0;padding:16px;border-radius:16px;border:1px solid ${BORDER};background:rgba(255,255,255,0.035)">
      <div style="display:flex;gap:2px;color:#FBBF24;font-size:10px">★★★★★</div>
      <blockquote style="margin:8px 0 0;font-size:12px;line-height:1.65;color:rgba(244,244,248,0.85)">“The forecast stopped the end-of-month panic. I check it once a week and close the app.”</blockquote>
      <figcaption style="margin-top:10px;font-size:9.5px;font-weight:700;letter-spacing:0.06em;color:rgba(244,244,248,0.45)">Thandi M. · Cape Town</figcaption>
    </figure>
    <figure style="flex:1 1 200px;margin:0;padding:16px;border-radius:16px;border:1px solid ${BORDER};background:rgba(255,255,255,0.035)">
      <div style="display:flex;gap:2px;color:#FBBF24;font-size:10px">★★★★★</div>
      <blockquote style="margin:8px 0 0;font-size:12px;line-height:1.65;color:rgba(244,244,248,0.85)">“Splitting a flat with three people used to be a group-chat war. Now it’s one screen.”</blockquote>
      <figcaption style="margin-top:10px;font-size:9.5px;font-weight:700;letter-spacing:0.06em;color:rgba(244,244,248,0.45)">Sizwe N. · Johannesburg</figcaption>
    </figure>
  </div>
</section>

<section style="padding:0 20px 26px;background:${BG}">
  <div style="display:flex;flex-wrap:wrap;gap:8px">
    <div style="flex:1 1 150px;height:170px;border-radius:16px;overflow:hidden">${img('photo-1512941937669-90a1b58e7e9c', 'Orbit app on a phone', 500)}</div>
    <div style="flex:1 1 150px;height:170px;border-radius:16px;overflow:hidden">${img('photo-1556742049-0cfed4f6a45d', 'Paying with a phone', 500)}</div>
    <div style="flex:1 1 150px;height:170px;border-radius:16px;overflow:hidden">${img('photo-1517245386807-bb43f82c33c4', 'Friends splitting a bill', 500)}</div>
  </div>
</section>

<section id="get" style="margin:0 20px 26px;padding:clamp(26px,7vw,38px) 22px;border-radius:22px;background:linear-gradient(120deg,${VIOLET},#4C1D95 60%,#0E7490);text-align:center">
  <h2 style="margin:0;font-family:${DISPLAY};font-size:clamp(21px,6vw,27px);letter-spacing:-0.04em;color:#fff">Put your money in orbit.</h2>
  <p style="margin:9px auto 0;max-width:300px;font-size:12px;line-height:1.65;color:rgba(255,255,255,0.8)">Free to start. R79 a month for unlimited accounts and splits.</p>
  <div style="display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin-top:18px">
    <a href="#" style="padding:12px 20px;border-radius:11px;background:#fff;color:#3B0764;font-size:11px;font-weight:800;text-decoration:none">App Store</a>
    <a href="#" style="padding:12px 20px;border-radius:11px;background:rgba(255,255,255,0.14);border:1px solid rgba(255,255,255,0.3);color:#fff;font-size:11px;font-weight:800;text-decoration:none">Google Play</a>
  </div>
</section>

<footer style="padding:20px;border-top:1px solid ${BORDER};text-align:center;background:${BG}">
  <strong style="font-family:${DISPLAY};font-size:12px;color:${CREAM}">Orbit</strong>
  <p style="margin:6px 0 0;font-size:9px;color:rgba(244,244,248,0.35)">© 2026 Orbit Money · hello@orbit.app · Privacy · Terms</p>
</footer>`,
  css: baseCss(BG),
};

export default orbit;
