import { baseCss, DISPLAY, avatar, img } from './shared';

const BG = '#07070C';
const CARD = 'rgba(255,255,255,0.045)';
const BORDER = 'rgba(255,255,255,0.09)';
const LILAC = '#A78BFA';
const MINT = '#5EEAD4';
const SOFT = 'rgba(255,255,255,0.62)';

const bars = [38, 56, 44, 72, 60, 88, 54, 96, 70, 82, 62, 92]
  .map(
    (height, index) =>
      `<span style="flex:1;height:${height}%;border-radius:4px;background:linear-gradient(180deg,${
        index % 3 === 0 ? MINT : LILAC
      },rgba(167,139,250,0.16))"></span>`
  )
  .join('');

const aurora = {
  id: 'aurora',
  name: 'Aurora',
  tagline: 'AI analytics platform',
  category: 'SaaS',
  accent: LILAC,
  accentSoft: '#1B1330',
  dark: true,
  preview: 'linear-gradient(135deg,#0B0716 0%,#1B1035 55%,#6D28D9 140%)',
  html: `
<header style="display:flex;align-items:center;justify-content:space-between;gap:12px;padding:15px 20px;background:rgba(7,7,12,0.92);border-bottom:1px solid rgba(255,255,255,0.07)">
  <div style="display:flex;align-items:center;gap:9px">
    <span style="display:grid;place-items:center;width:28px;height:28px;border-radius:9px;background:linear-gradient(135deg,${LILAC},${MINT});color:#0B0716;font-size:14px;font-weight:800">A</span>
    <strong style="font-family:${DISPLAY};font-size:16px;letter-spacing:-0.02em;color:#fff">Aurora</strong>
  </div>
  <nav style="display:inline-flex;gap:14px;font-size:12.5px;font-weight:600;color:${SOFT}">
    <a href="#product" style="color:inherit;text-decoration:none">Product</a>
    <a href="#pricing" style="color:inherit;text-decoration:none">Pricing</a>
    <a href="#customers" style="color:inherit;text-decoration:none">Customers</a>
  </nav>
  <a href="#" style="padding:9px 16px;border-radius:999px;background:#fff;color:#0B0716;font-size:12px;font-weight:800;text-decoration:none;white-space:nowrap">Start free</a>
</header>

<section style="padding:clamp(31px,7vw,44px) 20px 0;background-color:${BG};background-image:radial-gradient(90% 65% at 50% -8%,rgba(139,92,246,0.38),transparent 62%);text-align:center;color:#fff">
  <span style="display:inline-flex;align-items:center;gap:6px;padding:5px 12px;border-radius:999px;border:1px solid rgba(167,139,250,0.35);background:rgba(167,139,250,0.12);font-size:10px;font-weight:800;letter-spacing:0.1em;text-transform:uppercase;color:#C4B5FD">Aurora 2.0 is live</span>
  <h1 style="margin:18px 0 0;font-family:${DISPLAY};font-size:clamp(26px,8vw,37px);line-height:1.02;letter-spacing:-0.045em">Your metrics,<br/><span style="background:linear-gradient(100deg,${LILAC},${MINT});-webkit-background-clip:text;background-clip:text;color:transparent">finally awake.</span></h1>
  <p style="margin:15px auto 0;max-width:350px;font-size:14px;line-height:1.65;color:${SOFT}">Ask your data anything in plain English. Aurora turns product events into answers, alerts and forecasts — no SQL, no dashboards to babysit.</p>
  <div style="display:flex;flex-wrap:wrap;gap:10px;justify-content:center;margin-top:24px">
    <a href="#" style="padding:13px 24px;border-radius:12px;background:linear-gradient(100deg,${LILAC},#7C3AED);color:#fff;font-size:13.5px;font-weight:800;text-decoration:none;box-shadow:0 18px 40px -18px rgba(124,58,237,0.9)">Start free — 14 days</a>
    <a href="#" style="padding:13px 24px;border-radius:12px;border:1px solid rgba(255,255,255,0.18);background:rgba(255,255,255,0.04);color:#fff;font-size:13.5px;font-weight:700;text-decoration:none">Watch the 2-min tour</a>
  </div>
  <div style="display:flex;align-items:center;justify-content:center;gap:10px;margin-top:22px">
    <span style="display:flex">${avatar('photo-1494790108377-be9c29b29330', 'Customer', 28)}${avatar('photo-1500648767791-00dcc994a43e', 'Customer', 28)}${avatar('photo-1534528741775-53994a69daeb', 'Customer', 28)}</span>
    <span style="font-size:11.5px;color:rgba(255,255,255,0.55)">Trusted by <strong style="color:#fff">12,400</strong> product teams</span>
  </div>

  <div style="margin:34px auto 0;max-width:520px;border-radius:20px;border:1px solid ${BORDER};background:linear-gradient(180deg,rgba(24,20,40,0.96),rgba(10,8,18,0.96));box-shadow:0 40px 80px -50px rgba(124,58,237,0.95);overflow:hidden;text-align:left">
    <div style="display:flex;align-items:center;gap:6px;padding:10px 12px;border-bottom:1px solid rgba(255,255,255,0.07)">
      <span style="width:7px;height:7px;border-radius:999px;background:#FF6B6B"></span>
      <span style="width:7px;height:7px;border-radius:999px;background:#FFD166"></span>
      <span style="width:7px;height:7px;border-radius:999px;background:#4ADE80"></span>
      <span style="margin-left:auto;font-size:9.5px;letter-spacing:0.08em;text-transform:uppercase;color:rgba(255,255,255,0.35)">Live workspace</span>
    </div>
    <div style="padding:14px">
      <div style="display:flex;flex-wrap:wrap;gap:8px">
        <div style="flex:1 1 90px;padding:10px;border-radius:12px;background:${CARD};border:1px solid rgba(255,255,255,0.06)">
          <p style="margin:0;font-size:9.5px;letter-spacing:0.08em;text-transform:uppercase;color:rgba(255,255,255,0.4)">Active users</p>
          <p style="margin:5px 0 0;font-family:${DISPLAY};font-size:19px;color:#fff">48.2k</p>
          <p style="margin:2px 0 0;font-size:10px;color:${MINT}">▲ 18.4%</p>
        </div>
        <div style="flex:1 1 90px;padding:10px;border-radius:12px;background:${CARD};border:1px solid rgba(255,255,255,0.06)">
          <p style="margin:0;font-size:9.5px;letter-spacing:0.08em;text-transform:uppercase;color:rgba(255,255,255,0.4)">Revenue</p>
          <p style="margin:5px 0 0;font-family:${DISPLAY};font-size:19px;color:#fff">$92k</p>
          <p style="margin:2px 0 0;font-size:10px;color:${MINT}">▲ 7.1%</p>
        </div>
        <div style="flex:1 1 90px;padding:10px;border-radius:12px;background:${CARD};border:1px solid rgba(255,255,255,0.06)">
          <p style="margin:0;font-size:9.5px;letter-spacing:0.08em;text-transform:uppercase;color:rgba(255,255,255,0.4)">Churn</p>
          <p style="margin:5px 0 0;font-family:${DISPLAY};font-size:19px;color:#fff">1.2%</p>
          <p style="margin:2px 0 0;font-size:10px;color:${LILAC}">▼ 0.4%</p>
        </div>
      </div>
      <div style="margin-top:10px;padding:12px;border-radius:12px;background:${CARD};border:1px solid rgba(255,255,255,0.06)">
        <div style="display:flex;align-items:center;justify-content:space-between">
          <span style="font-size:11px;font-weight:700;color:#fff">Weekly activation</span>
          <span style="font-size:10px;color:rgba(255,255,255,0.45)">Last 12 weeks</span>
        </div>
        <div style="display:flex;align-items:flex-end;gap:4px;height:58px;margin-top:10px">${bars}</div>
      </div>
      <div style="display:flex;align-items:center;gap:8px;margin-top:10px;padding:9px 11px;border-radius:11px;background:rgba(94,234,212,0.08);border:1px solid rgba(94,234,212,0.22)">
        <span style="font-size:12px">✦</span>
        <span style="font-size:10.5px;line-height:1.45;color:#CFEDE7">Aurora: activation dropped 6% in Germany — likely the new onboarding step.</span>
      </div>
    </div>
  </div>
</section>

<section style="padding:26px 20px 6px;background:${BG};text-align:center">
  <p style="margin:0 0 12px;font-size:9.5px;font-weight:800;letter-spacing:0.18em;text-transform:uppercase;color:rgba(255,255,255,0.35)">Powering data teams at</p>
  <div style="display:flex;flex-wrap:wrap;gap:20px;align-items:center;justify-content:center;font-family:${DISPLAY};font-size:14px;font-weight:700;letter-spacing:-0.01em;color:rgba(255,255,255,0.32)">
    <span>Northwind</span><span>Lumen</span><span>Kite</span><span>Forma</span><span>Halcyon</span>
  </div>
</section>

<section id="product" style="padding:clamp(22px,7vw,32px) 20px;background:${BG}">
  <p style="margin:0;font-size:10px;font-weight:800;letter-spacing:0.16em;text-transform:uppercase;color:${LILAC}">The workspace</p>
  <h2 style="margin:10px 0 0;font-family:${DISPLAY};font-size:clamp(20px,6vw,25px);line-height:1.12;letter-spacing:-0.035em;color:#fff">Built for questions, not queries.</h2>
  <p style="margin:10px 0 18px;font-size:13px;line-height:1.65;color:${SOFT}">Three surfaces, one source of truth. Every insight links back to the events that produced it.</p>
  <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px">
    <article style="padding:16px;border-radius:16px;border:1px solid ${BORDER};background:${CARD}">
      <span style="display:grid;place-items:center;width:34px;height:34px;border-radius:11px;background:rgba(167,139,250,0.16);color:${LILAC};font-size:15px">◎</span>
      <h3 style="margin:12px 0 0;font-size:13.5px;color:#fff">Ask in English</h3>
      <p style="margin:5px 0 0;font-size:11.5px;line-height:1.6;color:${SOFT}">“Which plan converts best in week one?” Get a chart and the reasoning behind it.</p>
      <div style="margin-top:12px;padding:8px 10px;border-radius:10px;background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.07);font-size:10px;color:rgba(255,255,255,0.6)">Ask Aurora anything…</div>
    </article>
    <article style="padding:16px;border-radius:16px;border:1px solid ${BORDER};background:${CARD}">
      <span style="display:grid;place-items:center;width:34px;height:34px;border-radius:11px;background:rgba(94,234,212,0.14);color:${MINT};font-size:15px">⚡</span>
      <h3 style="margin:12px 0 0;font-size:13.5px;color:#fff">Anomaly alerts</h3>
      <p style="margin:5px 0 0;font-size:11.5px;line-height:1.6;color:${SOFT}">Aurora watches every funnel and pings you in Slack before a dip becomes a fire.</p>
      <div style="margin-top:12px;display:flex;align-items:center;gap:6px;padding:7px 9px;border-radius:999px;background:rgba(239,68,68,0.12);border:1px solid rgba(239,68,68,0.25);font-size:10px;font-weight:700;color:#FCA5A5">● Checkout errors up 24%</div>
    </article>
    <article style="padding:16px;border-radius:16px;border:1px solid ${BORDER};background:${CARD}">
      <span style="display:grid;place-items:center;width:34px;height:34px;border-radius:11px;background:rgba(255,255,255,0.08);color:#fff;font-size:15px">◇</span>
      <h3 style="margin:12px 0 0;font-size:13.5px;color:#fff">Forecasts</h3>
      <p style="margin:5px 0 0;font-size:11.5px;line-height:1.6;color:${SOFT}">Project revenue and retention 90 days out, with the confidence band built in.</p>
      <div style="display:flex;align-items:flex-end;gap:3px;height:30px;margin-top:12px">
        <span style="flex:1;height:40%;border-radius:3px;background:rgba(255,255,255,0.14)"></span>
        <span style="flex:1;height:58%;border-radius:3px;background:rgba(255,255,255,0.18)"></span>
        <span style="flex:1;height:50%;border-radius:3px;background:rgba(255,255,255,0.22)"></span>
        <span style="flex:1;height:74%;border-radius:3px;background:rgba(167,139,250,0.55)"></span>
        <span style="flex:1;height:92%;border-radius:3px;background:${LILAC}"></span>
      </div>
    </article>
  </div>
  <div style="display:flex;flex-wrap:wrap;gap:14px;align-items:center;margin-top:12px;padding:14px;border-radius:18px;border:1px solid ${BORDER};background:${CARD}">
    <div style="flex:1 1 150px;height:120px;border-radius:14px;overflow:hidden">${img('photo-1618005182384-a83a8bd57fbe', 'Abstract data artwork', 700)}</div>
    <div style="flex:1 1 190px">
      <p style="margin:0;font-size:10px;font-weight:800;letter-spacing:0.14em;text-transform:uppercase;color:${MINT}">Warehouse-native</p>
      <h3 style="margin:8px 0 0;font-family:${DISPLAY};font-size:17px;line-height:1.25;color:#fff">Your data never leaves your warehouse.</h3>
      <p style="margin:7px 0 0;font-size:11.5px;line-height:1.6;color:${SOFT}">Query Snowflake, BigQuery or Postgres in place. No copies, no pipeline rewrites, SOC 2 Type II.</p>
    </div>
  </div>
</section>

<section style="display:flex;flex-wrap:wrap;gap:14px;padding:24px 20px;background:linear-gradient(100deg,rgba(167,139,250,0.14),rgba(94,234,212,0.1));border-top:1px solid rgba(255,255,255,0.06);border-bottom:1px solid rgba(255,255,255,0.06)">
  <div style="flex:1 1 100px;text-align:center"><p style="margin:0;font-family:${DISPLAY};font-size:clamp(20px,6vw,23px);color:#fff">4.2×</p><p style="margin:4px 0 0;font-size:9.5px;letter-spacing:0.1em;text-transform:uppercase;color:rgba(255,255,255,0.5)">Faster answers</p></div>
  <div style="flex:1 1 100px;text-align:center"><p style="margin:0;font-family:${DISPLAY};font-size:clamp(20px,6vw,23px);color:#fff">12k</p><p style="margin:4px 0 0;font-size:9.5px;letter-spacing:0.1em;text-transform:uppercase;color:rgba(255,255,255,0.5)">Teams</p></div>
  <div style="flex:1 1 100px;text-align:center"><p style="margin:0;font-family:${DISPLAY};font-size:clamp(20px,6vw,23px);color:#fff">99.99%</p><p style="margin:4px 0 0;font-size:9.5px;letter-spacing:0.1em;text-transform:uppercase;color:rgba(255,255,255,0.5)">Uptime</p></div>
  <div style="flex:1 1 100px;text-align:center"><p style="margin:0;font-family:${DISPLAY};font-size:clamp(20px,6vw,23px);color:#fff">SOC 2</p><p style="margin:4px 0 0;font-size:9.5px;letter-spacing:0.1em;text-transform:uppercase;color:rgba(255,255,255,0.5)">Certified</p></div>
</section>

<section id="customers" style="padding:clamp(21px,7vw,30px) 20px;background:${BG}">
  <div style="display:flex;flex-wrap:wrap;gap:12px">
    <figure style="flex:1 1 240px;margin:0;padding:18px;border-radius:18px;border:1px solid ${BORDER};background:${CARD}">
      <div style="display:flex;gap:2px;color:#FBBF24;font-size:11px">★★★★★</div>
      <blockquote style="margin:10px 0 0;font-size:13px;line-height:1.65;color:rgba(255,255,255,0.85)">“We replaced three dashboards and a weekly analytics meeting. Aurora answers in seconds what used to take a day.”</blockquote>
      <figcaption style="display:flex;align-items:center;gap:9px;margin-top:14px">
        ${avatar('photo-1494790108377-be9c29b29330', 'Maya Chen', 32)}
        <span><span style="display:block;font-size:11.5px;font-weight:700;color:#fff">Maya Chen</span><span style="display:block;font-size:10px;color:rgba(255,255,255,0.45)">Head of Product, Lumen</span></span>
      </figcaption>
    </figure>
    <figure style="flex:1 1 240px;margin:0;padding:18px;border-radius:18px;border:1px solid ${BORDER};background:${CARD}">
      <div style="display:flex;gap:2px;color:#FBBF24;font-size:11px">★★★★★</div>
      <blockquote style="margin:10px 0 0;font-size:13px;line-height:1.65;color:rgba(255,255,255,0.85)">“The anomaly alerts caught a broken checkout on a Sunday. That one ping paid for the year.”</blockquote>
      <figcaption style="display:flex;align-items:center;gap:9px;margin-top:14px">
        ${avatar('photo-1500648767791-00dcc994a43e', 'Tomas Berg', 32)}
        <span><span style="display:block;font-size:11.5px;font-weight:700;color:#fff">Tomas Berg</span><span style="display:block;font-size:10px;color:rgba(255,255,255,0.45)">CTO, Northwind</span></span>
      </figcaption>
    </figure>
  </div>
</section>

<section id="pricing" style="padding:10px 20px 32px;background:${BG}">
  <h2 style="margin:0;font-family:${DISPLAY};font-size:clamp(20px,6vw,23px);letter-spacing:-0.03em;color:#fff;text-align:center">Simple, honest pricing</h2>
  <p style="margin:7px 0 18px;font-size:12.5px;text-align:center;color:${SOFT}">Start free. Upgrade when your team asks for more.</p>
  <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px">
    <article style="padding:18px;border-radius:16px;border:1px solid ${BORDER};background:${CARD}">
      <p style="margin:0;font-size:10.5px;font-weight:800;letter-spacing:0.1em;text-transform:uppercase;color:rgba(255,255,255,0.45)">Starter</p>
      <p style="margin:8px 0 0;font-family:${DISPLAY};font-size:clamp(20px,6vw,26px);color:#fff">$0</p>
      <p style="margin:2px 0 0;font-size:10.5px;color:rgba(255,255,255,0.4)">forever</p>
      <p style="margin:12px 0 0;font-size:11.5px;line-height:1.9;color:${SOFT}">✓ 1 project<br/>✓ 50k events / mo<br/>✓ 7-day history</p>
      <a href="#" style="display:block;margin-top:14px;padding:10px;border-radius:10px;border:1px solid rgba(255,255,255,0.18);color:#fff;font-size:12px;font-weight:700;text-align:center;text-decoration:none">Get started</a>
    </article>
    <article style="padding:18px;border-radius:16px;border:1px solid rgba(167,139,250,0.5);background:linear-gradient(180deg,rgba(167,139,250,0.18),rgba(167,139,250,0.04));box-shadow:0 24px 50px -34px rgba(167,139,250,0.8)">
      <div style="display:flex;align-items:center;justify-content:space-between">
        <p style="margin:0;font-size:10.5px;font-weight:800;letter-spacing:0.1em;text-transform:uppercase;color:#DDD6FE">Growth</p>
        <span style="padding:3px 8px;border-radius:999px;background:${LILAC};color:#1B1330;font-size:8.5px;font-weight:800;letter-spacing:0.06em;text-transform:uppercase">Popular</span>
      </div>
      <p style="margin:8px 0 0;font-family:${DISPLAY};font-size:clamp(20px,6vw,26px);color:#fff">$49</p>
      <p style="margin:2px 0 0;font-size:10.5px;color:rgba(255,255,255,0.45)">per month</p>
      <p style="margin:12px 0 0;font-size:11.5px;line-height:1.9;color:rgba(255,255,255,0.8)">✓ Unlimited projects<br/>✓ 5M events / mo<br/>✓ Alerts &amp; forecasts</p>
      <a href="#" style="display:block;margin-top:14px;padding:10px;border-radius:10px;background:#fff;color:#0B0716;font-size:12px;font-weight:800;text-align:center;text-decoration:none">Start 14-day trial</a>
    </article>
    <article style="padding:18px;border-radius:16px;border:1px solid ${BORDER};background:${CARD}">
      <p style="margin:0;font-size:10.5px;font-weight:800;letter-spacing:0.1em;text-transform:uppercase;color:rgba(255,255,255,0.45)">Scale</p>
      <p style="margin:8px 0 0;font-family:${DISPLAY};font-size:clamp(20px,6vw,26px);color:#fff">Custom</p>
      <p style="margin:2px 0 0;font-size:10.5px;color:rgba(255,255,255,0.4)">annual</p>
      <p style="margin:12px 0 0;font-size:11.5px;line-height:1.9;color:${SOFT}">✓ SSO &amp; audit logs<br/>✓ Dedicated support<br/>✓ Custom retention</p>
      <a href="#" style="display:block;margin-top:14px;padding:10px;border-radius:10px;border:1px solid rgba(255,255,255,0.18);color:#fff;font-size:12px;font-weight:700;text-align:center;text-decoration:none">Talk to sales</a>
    </article>
  </div>
</section>

<section style="margin:0 20px 26px;padding:clamp(21px,7vw,30px) 22px;border-radius:22px;background:linear-gradient(120deg,#7C3AED,#4C1D95 60%,#0F766E);text-align:center;color:#fff">
  <h2 style="margin:0;font-family:${DISPLAY};font-size:clamp(20px,6vw,24px);letter-spacing:-0.03em">Stop guessing. Start asking.</h2>
  <p style="margin:8px auto 0;max-width:300px;font-size:12.5px;line-height:1.6;color:rgba(255,255,255,0.8)">Set up in four minutes. Your first insight is usually faster.</p>
  <a href="#" style="display:inline-block;margin-top:18px;padding:12px 24px;border-radius:12px;background:#fff;color:#3B0764;font-size:13px;font-weight:800;text-decoration:none">Create your workspace</a>
</section>

<footer style="padding:22px 20px;border-top:1px solid rgba(255,255,255,0.07);text-align:center">
  <strong style="font-family:${DISPLAY};font-size:13px;color:#fff">Aurora</strong>
  <p style="margin:6px 0 0;font-size:10.5px;color:rgba(255,255,255,0.35)">© 2026 Aurora Labs · hello@aurora.app</p>
</footer>`,
  css: baseCss(BG),
};

export default aurora;
