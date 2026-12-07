import { baseCss, INK, MUTED, LINE, img, avatar } from './shared';

const launch = {
  id: 'launch',
  name: 'Launchpad',
  tagline: 'SaaS landing page',
  category: 'SaaS',
  accent: '#4F46E5',
  accentSoft: '#EEF0FF',
  preview: 'linear-gradient(135deg,#EEF0FF 0%,#E3E7FF 55%,#FFF3E4 100%)',
  html: `
<div style="padding:9px 16px;background:${INK};color:#fff;text-align:center;font-size:11.5px;font-weight:600">New: build and ship in a weekend →</div>
<header style="display:flex;align-items:center;justify-content:space-between;gap:12px;padding:16px 20px;background:#fff;border-bottom:1px solid ${LINE}">
  <strong style="font-size:17px;letter-spacing:-0.02em">Orbit</strong>
  <nav style="display:inline-flex;gap:16px;font-size:13px;font-weight:600">
    <a href="#" style="color:${MUTED};text-decoration:none">Product</a>
    <a href="#" style="color:${MUTED};text-decoration:none">Pricing</a>
    <a href="#" style="color:${MUTED};text-decoration:none">Docs</a>
  </nav>
</header>
<section style="padding:clamp(34px,7vw,48px) 20px 40px;background:linear-gradient(160deg,#EEF0FF 0%,#F8F7FF 58%,#FFF8EC 100%);text-align:center">
  <p style="margin:0 0 12px;font-size:11.5px;font-weight:800;letter-spacing:0.16em;text-transform:uppercase;color:#4F46E5">Ship faster</p>
  <h1 style="margin:0;font-size:clamp(26px,8vw,34px);line-height:1.08;letter-spacing:-0.035em">Your next app, without the busywork</h1>
  <p style="margin:14px auto 0;max-width:360px;font-size:14.5px;line-height:1.65;color:${MUTED}">Plan, build and launch in one calm workspace. No servers to babysit, no setup weekends lost.</p>
  <div style="display:flex;flex-wrap:wrap;gap:10px;justify-content:center;margin-top:24px">
    <a href="#" style="padding:13px 26px;border-radius:999px;background:#4F46E5;color:#fff;font-size:14px;font-weight:700;text-decoration:none;box-shadow:0 14px 28px -16px rgba(79,70,229,0.8)">Start free</a>
    <a href="#" style="padding:13px 26px;border-radius:999px;border:1px solid #DCDCF0;background:#fff;color:${INK};font-size:14px;font-weight:700;text-decoration:none">Book a demo</a>
  </div>
  <div style="margin:34px auto 0;max-width:520px;border-radius:20px;border:1px solid #E2E2F0;background:#fff;box-shadow:0 30px 60px -40px rgba(40,30,100,0.6);overflow:hidden">
    <div style="display:flex;gap:5px;padding:10px 12px;border-bottom:1px solid ${LINE}">
      <span style="width:7px;height:7px;border-radius:999px;background:#FFD3D3"></span>
      <span style="width:7px;height:7px;border-radius:999px;background:#FFE7B8"></span>
      <span style="width:7px;height:7px;border-radius:999px;background:#C8F0D8"></span>
    </div>
    <div style="display:flex;gap:10px;padding:16px">
      <div style="flex:0 0 74px;border-radius:10px;background:#F3F3FA"></div>
      <div style="flex:1;display:grid;gap:8px">
        <div style="height:12px;width:62%;border-radius:6px;background:#E7E7F4"></div>
        <div style="height:8px;width:90%;border-radius:6px;background:#F0F0F8"></div>
        <div style="height:8px;width:76%;border-radius:6px;background:#F0F0F8"></div>
        <div style="height:34px;border-radius:8px;background:linear-gradient(90deg,#EEF0FF,#E3E7FF)"></div>
      </div>
    </div>
  </div>
</section>
<section style="padding:22px 20px 6px;text-align:center">
  <p style="margin:0 0 12px;font-size:10.5px;font-weight:800;letter-spacing:0.14em;text-transform:uppercase;color:#8A8A99">Trusted by teams at</p>
  <div style="display:flex;flex-wrap:wrap;gap:22px;align-items:center;justify-content:center;font-size:14px;font-weight:800;letter-spacing:-0.02em;color:#B4B4C2">
    <span>Northwind</span><span>Acme</span><span>Lumen</span><span>Orbit</span><span>Kite</span>
  </div>
  <div style="display:flex;align-items:center;justify-content:center;gap:9px;margin-top:16px">
    ${avatar('photo-1494790108377-be9c29b29330', 'Builder', 26)}${avatar('photo-1500648767791-00dcc994a43e', 'Builder', 26)}${avatar('photo-1534528741775-53994a69daeb', 'Builder', 26)}
    <span style="font-size:11px;color:${MUTED}">Loved by 12,000+ builders</span>
  </div>
</section>
<section style="padding:clamp(21px,7vw,30px) 20px 12px">
  <h2 style="margin:0 0 6px;font-size:clamp(20px,6vw,22px);letter-spacing:-0.025em">Everything in one place</h2>
  <p style="margin:0 0 16px;font-size:13px;line-height:1.6;color:${MUTED}">Fewer tabs, fewer tools, more shipped work.</p>
  <div style="display:flex;flex-wrap:wrap;gap:12px">
    <article style="flex:1 1 210px;padding:18px;border:1px solid ${LINE};border-radius:18px;background:#fff">
      <span style="display:grid;place-items:center;width:40px;height:40px;border-radius:13px;background:#EEF0FF;color:#4F46E5;font-weight:800">1</span>
      <h3 style="margin:12px 0 0;font-size:14.5px">Design visually</h3>
      <p style="margin:5px 0 0;font-size:12.5px;line-height:1.6;color:${MUTED}">Drag real components onto the canvas and see the result instantly.</p>
    </article>
    <article style="flex:1 1 210px;padding:18px;border:1px solid ${LINE};border-radius:18px;background:#fff">
      <span style="display:grid;place-items:center;width:40px;height:40px;border-radius:13px;background:#E8F7EF;color:#12805C;font-weight:800">2</span>
      <h3 style="margin:12px 0 0;font-size:14.5px">Publish anywhere</h3>
      <p style="margin:5px 0 0;font-size:12.5px;line-height:1.6;color:${MUTED}">A live link today, native installers whenever you are ready.</p>
    </article>
    <article style="flex:1 1 210px;padding:18px;border:1px solid ${LINE};border-radius:18px;background:#fff">
      <span style="display:grid;place-items:center;width:40px;height:40px;border-radius:13px;background:#FFF4E5;color:#B4761A;font-weight:800">3</span>
      <h3 style="margin:12px 0 0;font-size:14.5px">Own the details</h3>
      <p style="margin:5px 0 0;font-size:12.5px;line-height:1.6;color:${MUTED}">Fine-tune spacing, type and colour without fighting the tool.</p>
    </article>
  </div>
</section>
<section style="padding:24px 20px;background:${INK}">
  <div style="display:flex;flex-wrap:wrap;gap:18px;justify-content:space-between">
    <div style="flex:1 1 120px;text-align:center"><p style="margin:0;font-size:clamp(20px,6vw,26px);font-weight:800;letter-spacing:-0.03em;color:#fff">12k</p><p style="margin:4px 0 0;font-size:11px;font-weight:600;letter-spacing:0.08em;text-transform:uppercase;color:rgba(255,255,255,0.6)">Teams</p></div>
    <div style="flex:1 1 120px;text-align:center"><p style="margin:0;font-size:clamp(20px,6vw,26px);font-weight:800;letter-spacing:-0.03em;color:#fff">4.9</p><p style="margin:4px 0 0;font-size:11px;font-weight:600;letter-spacing:0.08em;text-transform:uppercase;color:rgba(255,255,255,0.6)">Rating</p></div>
    <div style="flex:1 1 120px;text-align:center"><p style="margin:0;font-size:clamp(20px,6vw,26px);font-weight:800;letter-spacing:-0.03em;color:#fff">99.9%</p><p style="margin:4px 0 0;font-size:11px;font-weight:600;letter-spacing:0.08em;text-transform:uppercase;color:rgba(255,255,255,0.6)">Uptime</p></div>
  </div>
</section>
<section style="margin:22px;padding:clamp(21px,7vw,30px) 22px;border-radius:22px;background:linear-gradient(140deg,#4F46E5,#6D5BFF);text-align:center;color:#fff">
  <h2 style="margin:0;font-size:clamp(20px,6vw,23px);letter-spacing:-0.025em">Start building today</h2>
  <p style="margin:8px auto 0;max-width:300px;font-size:13px;line-height:1.55;color:rgba(255,255,255,0.85)">Free to try. No credit card, no setup call.</p>
  <a href="#" style="display:inline-block;margin-top:18px;padding:12px 24px;border-radius:999px;background:#fff;color:#4F46E5;font-size:13px;font-weight:800;text-decoration:none">Create an account</a>
</section>
<footer style="padding:26px 20px;border-top:1px solid ${LINE};background:#fff;text-align:center">
  <strong style="font-size:14px;letter-spacing:-0.02em">Orbit</strong>
  <p style="margin:6px 0 0;font-size:11.5px;color:#8A8A99">© 2026 Orbit Labs. All rights reserved.</p>
</footer>`,
  css: baseCss(),
};

const store = {
  id: 'store',
  name: 'Storefront',
  tagline: 'Shop and product grid',
  category: 'Commerce',
  accent: '#E4572E',
  accentSoft: '#FFF0EB',
  preview: 'linear-gradient(135deg,#FFE6DE 0%,#FFD3C6 50%,#FFF4E8 100%)',
  html: `
<div style="padding:9px 16px;background:#E4572E;color:#fff;text-align:center;font-size:11.5px;font-weight:700">Free shipping over $50 · 30-day returns</div>
<header style="display:flex;align-items:center;justify-content:space-between;gap:12px;padding:16px 20px;background:#fff;border-bottom:1px solid ${LINE}">
  <strong style="font-size:17px;letter-spacing:-0.02em">Field &amp; Form</strong>
  <nav style="display:inline-flex;gap:16px;font-size:13px;font-weight:600">
    <a href="#" style="color:${INK};text-decoration:none">Shop</a>
    <a href="#" style="color:${MUTED};text-decoration:none">About</a>
    <a href="#" style="color:${MUTED};text-decoration:none">Cart (0)</a>
  </nav>
</header>
<section style="padding:clamp(27px,7vw,38px) 20px;background:linear-gradient(150deg,#FFF3EC 0%,#FFE4D8 100%)">
  <div style="display:flex;flex-wrap:wrap;gap:24px;align-items:center">
    <div style="flex:1 1 280px">
      <p style="margin:0 0 10px;font-size:11px;font-weight:800;letter-spacing:0.14em;text-transform:uppercase;color:#E4572E">Spring drop</p>
      <h1 style="margin:0;font-size:clamp(26px,8vw,32px);line-height:1.08;letter-spacing:-0.035em">Made for slow mornings</h1>
      <p style="margin:12px 0 0;max-width:340px;font-size:14px;line-height:1.65;color:${MUTED}">Small-batch ceramics and everyday objects, made by hand in Cape Town.</p>
      <a href="#" style="display:inline-block;margin-top:20px;padding:13px 26px;border-radius:999px;background:${INK};color:#fff;font-size:13.5px;font-weight:700;text-decoration:none">Shop the drop</a>
    </div>
    <div style="flex:1 1 260px;aspect-ratio:4/3;border-radius:22px;overflow:hidden;box-shadow:0 26px 50px -34px rgba(120,50,20,0.7)">${img('photo-1495474472287-4d71bcdd2085', 'Ceramics on a morning table', 900)}</div>
  </div>
</section>
<section style="padding:26px 20px">
  <div style="display:flex;align-items:end;justify-content:space-between;gap:10px">
    <h2 style="margin:0;font-size:20px;letter-spacing:-0.02em">New arrivals</h2>
    <a href="#" style="font-size:11.5px;font-weight:700;color:#E4572E;text-decoration:none">See all →</a>
  </div>
  <div style="display:flex;flex-wrap:wrap;gap:12px;margin-top:14px">
    <article style="flex:1 1 150px;overflow:hidden;border:1px solid ${LINE};border-radius:16px;background:#fff">
      <div style="height:140px;overflow:hidden">${img('photo-1483985988355-763728e1935b', 'Everyday tote', 500)}</div>
      <div style="padding:12px"><p style="margin:0;font-size:12.5px;font-weight:700">Everyday tote</p><p style="margin:3px 0 0;font-size:12px;color:${MUTED}">$38.00</p></div>
    </article>
    <article style="flex:1 1 150px;overflow:hidden;border:1px solid ${LINE};border-radius:16px;background:#fff">
      <div style="height:140px;overflow:hidden">${img('photo-1495474472287-4d71bcdd2085', 'Studio mug', 500)}</div>
      <div style="padding:12px"><p style="margin:0;font-size:12.5px;font-weight:700">Studio mug</p><p style="margin:3px 0 0;font-size:12px;color:${MUTED}">$22.00</p></div>
    </article>
    <article style="flex:1 1 150px;overflow:hidden;border:1px solid ${LINE};border-radius:16px;background:#fff">
      <div style="height:140px;overflow:hidden">${img('photo-1441986300917-64674bd600d8', 'Field cap in store', 500)}</div>
      <div style="padding:12px"><p style="margin:0;font-size:12.5px;font-weight:700">Field cap</p><p style="margin:3px 0 0;font-size:12px;color:${MUTED}">$29.00</p></div>
    </article>
  </div>
</section>
<section style="padding:26px 20px;background:#fff">
  <div style="display:flex;flex-wrap:wrap;gap:12px">
    <figure style="flex:1 1 240px;margin:0;padding:18px;border:1px solid ${LINE};border-radius:18px">
      <p style="margin:0;font-size:13.5px;line-height:1.65">“The mug is even better in person. Shipping was quick and the packaging was lovely.”</p>
      <figcaption style="margin-top:12px;font-size:11.5px;font-weight:700;color:${MUTED}">Thandi M. · Verified buyer</figcaption>
    </figure>
    <div style="flex:1 1 240px;padding:18px;border-radius:18px;background:#FFF3EC">
      <p style="margin:0;font-size:11px;font-weight:800;letter-spacing:0.12em;text-transform:uppercase;color:#E4572E">Visit us</p>
      <p style="margin:8px 0 0;font-size:13.5px;line-height:1.6">12 Kloof Street, Cape Town<br/>Open Tue–Sun, 9am–5pm</p>
    </div>
  </div>
</section>
<footer style="padding:26px 20px;border-top:1px solid ${LINE};background:#fff;text-align:center">
  <strong style="font-size:14px;letter-spacing:-0.02em">Field &amp; Form</strong>
  <p style="margin:6px 0 0;font-size:11.5px;color:#8A8A99">© 2026 Field &amp; Form. Made by hand.</p>
</footer>`,
  css: baseCss('#FFF9F5'),
};

const studio = {
  id: 'studio',
  name: 'Studio',
  tagline: 'Portfolio for creatives',
  category: 'Portfolio',
  accent: '#B9F45A',
  accentSoft: '#F2FCE0',
  dark: true,
  preview: 'linear-gradient(135deg,#15151B 0%,#23232E 60%,#B9F45A 140%)',
  html: `
<header style="display:flex;align-items:center;justify-content:space-between;gap:12px;padding:18px 20px;background:#0E0E13;color:#fff">
  <strong style="font-size:16px;letter-spacing:-0.02em">Nova Studio</strong>
  <nav style="display:inline-flex;gap:16px;font-size:12.5px;font-weight:600">
    <a href="#" style="color:rgba(255,255,255,0.7);text-decoration:none">Work</a>
    <a href="#" style="color:rgba(255,255,255,0.7);text-decoration:none">About</a>
    <a href="#" style="color:#B9F45A;text-decoration:none">Contact</a>
  </nav>
</header>
<section style="padding:clamp(39px,7vw,56px) 20px 44px;background:#0E0E13;color:#fff">
  <p style="margin:0 0 14px;font-size:11px;font-weight:800;letter-spacing:0.16em;text-transform:uppercase;color:#B9F45A">Independent design studio</p>
  <h1 style="margin:0;font-size:clamp(26px,8vw,38px);line-height:1.02;letter-spacing:-0.04em">We make brands<br/>people remember.</h1>
  <p style="margin:16px 0 0;max-width:340px;font-size:14px;line-height:1.65;color:rgba(255,255,255,0.65)">Identity, packaging and digital work for founders who care about the details.</p>
  <a href="#" style="display:inline-block;margin-top:24px;padding:13px 26px;border-radius:999px;background:#B9F45A;color:#0E0E13;font-size:13.5px;font-weight:800;text-decoration:none">Start a project</a>
</section>
<section style="padding:28px 20px;background:#0E0E13">
  <div style="display:flex;align-items:end;justify-content:space-between;gap:10px">
    <h2 style="margin:0;font-size:18px;letter-spacing:-0.02em;color:#fff">Selected work</h2>
    <span style="font-size:11px;color:rgba(255,255,255,0.45)">2024 — 2026</span>
  </div>
  <div style="display:flex;flex-wrap:wrap;gap:12px;margin-top:14px">
    <article style="flex:1 1 200px">
      <div style="aspect-ratio:4/3;border-radius:16px;overflow:hidden">${img('photo-1495474472287-4d71bcdd2085', 'Kite Coffee brand identity', 600)}</div>
      <p style="margin:10px 0 0;font-size:13px;font-weight:700;color:#fff">Kite Coffee</p>
      <p style="margin:2px 0 0;font-size:11px;color:rgba(255,255,255,0.5)">Brand identity</p>
    </article>
    <article style="flex:1 1 200px">
      <div style="aspect-ratio:4/3;border-radius:16px;overflow:hidden">${img('photo-1517336714731-489689fd1ca8', 'Lumen Health digital product', 600)}</div>
      <p style="margin:10px 0 0;font-size:13px;font-weight:700;color:#fff">Lumen Health</p>
      <p style="margin:2px 0 0;font-size:11px;color:rgba(255,255,255,0.5)">Digital product</p>
    </article>
    <article style="flex:1 1 200px">
      <div style="aspect-ratio:4/3;border-radius:16px;overflow:hidden">${img('photo-1506905925346-21bda4d32df4', 'Atlas Outdoors packaging', 600)}</div>
      <p style="margin:10px 0 0;font-size:13px;font-weight:700;color:#fff">Atlas Outdoors</p>
      <p style="margin:2px 0 0;font-size:11px;color:rgba(255,255,255,0.5)">Packaging</p>
    </article>
  </div>
</section>
<section style="padding:clamp(21px,7vw,30px) 20px;background:#F7F7F3;color:${INK}">
  <div style="display:flex;flex-wrap:wrap;gap:22px">
    <div style="flex:1 1 240px">
      <p style="margin:0;font-size:11px;font-weight:800;letter-spacing:0.14em;text-transform:uppercase;color:#7A7A6E">About</p>
      <h2 style="margin:10px 0 0;font-size:clamp(20px,6vw,24px);line-height:1.2;letter-spacing:-0.03em">Small team. Senior hands. No hand-offs.</h2>
    </div>
    <div style="flex:1 1 240px">
      <p style="margin:0;font-size:13px;line-height:1.7;color:${MUTED}">We are a two-person studio working with a handful of clients at a time. You talk to the people doing the work, every week.</p>
      <div style="display:flex;gap:18px;margin-top:16px">
        <div><p style="margin:0;font-size:20px;font-weight:800">24</p><p style="margin:2px 0 0;font-size:10.5px;color:${MUTED}">Projects</p></div>
        <div><p style="margin:0;font-size:20px;font-weight:800">9</p><p style="margin:2px 0 0;font-size:10.5px;color:${MUTED}">Awards</p></div>
        <div><p style="margin:0;font-size:20px;font-weight:800">6</p><p style="margin:2px 0 0;font-size:10.5px;color:${MUTED}">Years</p></div>
      </div>
    </div>
  </div>
</section>
<section style="padding:clamp(24px,7vw,34px) 20px;background:#B9F45A;text-align:center;color:#0E0E13">
  <h2 style="margin:0;font-size:clamp(20px,6vw,24px);letter-spacing:-0.03em">Have something in mind?</h2>
  <p style="margin:8px 0 0;font-size:13px;color:rgba(14,14,19,0.7)">Tell us about it. We reply within two days.</p>
  <a href="mailto:hello@novastudio.co" style="display:inline-block;margin-top:16px;padding:12px 24px;border-radius:999px;background:#0E0E13;color:#fff;font-size:13px;font-weight:700;text-decoration:none">hello@novastudio.co</a>
</section>`,
  css: baseCss('#0E0E13'),
};

const table = {
  id: 'table',
  name: 'The Table',
  tagline: 'Restaurant and menu',
  category: 'Restaurant',
  accent: '#B45309',
  accentSoft: '#FDF2E4',
  preview: 'linear-gradient(135deg,#FDF2E4 0%,#F7DDBE 55%,#E9C79A 100%)',
  html: `
<header style="display:flex;align-items:center;justify-content:space-between;gap:12px;padding:18px 20px;background:#FFFBF5;border-bottom:1px solid #EFE3D2">
  <strong style="font-size:17px;letter-spacing:-0.02em;color:#3B2A1A">The Table</strong>
  <nav style="display:inline-flex;gap:16px;font-size:12.5px;font-weight:600">
    <a href="#" style="color:#7A6652;text-decoration:none">Menu</a>
    <a href="#" style="color:#7A6652;text-decoration:none">Visit</a>
    <a href="#" style="color:#B45309;text-decoration:none">Book</a>
  </nav>
</header>
<section style="padding:clamp(34px,7vw,48px) 20px 36px;background:linear-gradient(160deg,#FDF2E4,#F8E3C8);text-align:center">
  <p style="margin:0 0 12px;font-size:11px;font-weight:800;letter-spacing:0.16em;text-transform:uppercase;color:#B45309">Seasonal kitchen · Cape Town</p>
  <h1 style="margin:0;font-size:clamp(26px,8vw,34px);line-height:1.06;letter-spacing:-0.035em;color:#3B2A1A">Good food,<br/>slowly made.</h1>
  <p style="margin:14px auto 0;max-width:330px;font-size:14px;line-height:1.65;color:#7A6652">A small menu that changes with the market. Lunch and dinner, Tuesday to Sunday.</p>
  <div style="display:flex;flex-wrap:wrap;gap:10px;justify-content:center;margin-top:22px">
    <a href="#" style="padding:13px 26px;border-radius:999px;background:#3B2A1A;color:#fff;font-size:13.5px;font-weight:700;text-decoration:none">Book a table</a>
    <a href="#" style="padding:13px 26px;border-radius:999px;border:1px solid #DCC7AC;background:#FFFBF5;color:#3B2A1A;font-size:13.5px;font-weight:700;text-decoration:none">See the menu</a>
  </div>
</section>
<section style="padding:18px 20px 0;background:#FFFBF5">
  <div style="height:200px;border-radius:18px;overflow:hidden;box-shadow:0 24px 44px -34px rgba(80,50,20,0.7)">${img('photo-1414235077428-338989a2e8c0', 'Plated seasonal dish', 900)}</div>
</section>
<section style="padding:28px 20px;background:#FFFBF5">
  <h2 style="margin:0 0 4px;font-size:21px;letter-spacing:-0.02em;color:#3B2A1A">Today’s menu</h2>
  <p style="margin:0 0 16px;font-size:12.5px;color:#7A6652">Small plates, then something sweet.</p>
  <div style="display:flex;justify-content:space-between;gap:12px;padding:13px 0;border-bottom:1px solid #EFE3D2">
    <div><p style="margin:0;font-size:13.5px;font-weight:700;color:#3B2A1A">Sourdough &amp; eggs</p><p style="margin:2px 0 0;font-size:11.5px;color:#7A6652">Slow egg, herbs, chilli oil</p></div>
    <p style="margin:0;font-size:13.5px;font-weight:700;color:#3B2A1A">R95</p>
  </div>
  <div style="display:flex;justify-content:space-between;gap:12px;padding:13px 0;border-bottom:1px solid #EFE3D2">
    <div><p style="margin:0;font-size:13.5px;font-weight:700;color:#3B2A1A">Harvest bowl</p><p style="margin:2px 0 0;font-size:11.5px;color:#7A6652">Roast veg, grains, tahini</p></div>
    <p style="margin:0;font-size:13.5px;font-weight:700;color:#3B2A1A">R110</p>
  </div>
  <div style="display:flex;justify-content:space-between;gap:12px;padding:13px 0;border-bottom:1px solid #EFE3D2">
    <div><p style="margin:0;font-size:13.5px;font-weight:700;color:#3B2A1A">Line fish</p><p style="margin:2px 0 0;font-size:11.5px;color:#7A6652">Brown butter, lemon, greens</p></div>
    <p style="margin:0;font-size:13.5px;font-weight:700;color:#3B2A1A">R165</p>
  </div>
  <div style="display:flex;justify-content:space-between;gap:12px;padding:13px 0">
    <div><p style="margin:0;font-size:13.5px;font-weight:700;color:#3B2A1A">Olive oil cake</p><p style="margin:2px 0 0;font-size:11.5px;color:#7A6652">Whipped cream, citrus</p></div>
    <p style="margin:0;font-size:13.5px;font-weight:700;color:#3B2A1A">R75</p>
  </div>
</section>
<section style="padding:26px 20px;background:#F4E6D3">
  <div style="display:flex;flex-wrap:wrap;gap:12px">
    <div style="flex:1 1 200px;padding:18px;border-radius:18px;background:#FFFBF5">
      <p style="margin:0;font-size:11px;font-weight:800;letter-spacing:0.12em;text-transform:uppercase;color:#B45309">Hours</p>
      <p style="margin:8px 0 0;font-size:13px;line-height:1.7;color:#3B2A1A">Tue–Thu · 12–9pm<br/>Fri–Sat · 12–10pm<br/>Sunday · 12–4pm</p>
    </div>
    <div style="flex:1 1 200px;padding:18px;border-radius:18px;background:#3B2A1A;color:#fff">
      <p style="margin:0;font-size:11px;font-weight:800;letter-spacing:0.12em;text-transform:uppercase;color:rgba(255,255,255,0.6)">Find us</p>
      <p style="margin:8px 0 0;font-size:13px;line-height:1.7">8 Bree Street<br/>Cape Town 8001</p>
    </div>
  </div>
</section>
<footer style="padding:24px 20px;background:#3B2A1A;text-align:center">
  <strong style="font-size:14px;color:#fff;letter-spacing:-0.02em">The Table</strong>
  <p style="margin:6px 0 0;font-size:11.5px;color:rgba(255,255,255,0.55)">© 2026 The Table. All rights reserved.</p>
</footer>`,
  css: baseCss('#FFFBF5'),
};

const gather = {
  id: 'gather',
  name: 'Gather',
  tagline: 'Church and community',
  category: 'Community',
  accent: '#0F766E',
  accentSoft: '#E6F6F3',
  preview: 'linear-gradient(135deg,#E6F6F3 0%,#C9EDE6 55%,#FDF4E3 100%)',
  html: `
<div style="padding:9px 16px;background:#0F766E;color:#fff;text-align:center;font-size:11.5px;font-weight:600">Sunday service · 9am &amp; 11am · All welcome</div>
<header style="display:flex;align-items:center;justify-content:space-between;gap:12px;padding:16px 20px;background:#fff;border-bottom:1px solid ${LINE}">
  <strong style="font-size:17px;letter-spacing:-0.02em;color:#0F2E2A">Gather</strong>
  <nav style="display:inline-flex;gap:16px;font-size:12.5px;font-weight:600">
    <a href="#" style="color:${MUTED};text-decoration:none">Visit</a>
    <a href="#" style="color:${MUTED};text-decoration:none">Events</a>
    <a href="#" style="color:#0F766E;text-decoration:none">Give</a>
  </nav>
</header>
<section style="padding:clamp(32px,7vw,46px) 20px 38px;background:linear-gradient(160deg,#E6F6F3 0%,#F6FBF9 60%,#FDF4E3 100%)">
  <p style="margin:0 0 12px;font-size:11px;font-weight:800;letter-spacing:0.16em;text-transform:uppercase;color:#0F766E">A place to belong</p>
  <h1 style="margin:0;font-size:clamp(26px,8vw,33px);line-height:1.08;letter-spacing:-0.035em;color:#0F2E2A">Come as you are.<br/>Grow together.</h1>
  <p style="margin:14px 0 0;max-width:340px;font-size:14px;line-height:1.65;color:#4A6B66">A warm community in the heart of the city. Join us this Sunday or find a small group near you.</p>
  <div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:22px">
    <a href="#" style="padding:13px 26px;border-radius:999px;background:#0F766E;color:#fff;font-size:13.5px;font-weight:700;text-decoration:none">Plan your visit</a>
    <a href="#" style="padding:13px 26px;border-radius:999px;border:1px solid #CBE7E2;background:#fff;color:#0F2E2A;font-size:13.5px;font-weight:700;text-decoration:none">Watch online</a>
  </div>
  <div style="height:190px;margin-top:26px;border-radius:20px;overflow:hidden;box-shadow:0 26px 50px -36px rgba(15,60,54,0.6)">${img('photo-1521737604893-d14cc237f11d', 'Community gathered around a table', 900)}</div>
</section>
<section style="padding:26px 20px">
  <h2 style="margin:0 0 14px;font-size:20px;letter-spacing:-0.02em;color:#0F2E2A">This week</h2>
  <div style="display:grid;gap:10px">
    <article style="display:flex;gap:12px;padding:14px;border:1px solid ${LINE};border-radius:16px;background:#fff">
      <span style="display:grid;place-items:center;flex:0 0 46px;height:46px;border-radius:13px;background:#E6F6F3;color:#0F766E;font-size:11px;font-weight:800;line-height:1.1;text-align:center">SUN<br/>21</span>
      <div><h3 style="margin:0;font-size:13.5px;color:#0F2E2A">Sunday gathering</h3><p style="margin:3px 0 0;font-size:12px;line-height:1.5;color:${MUTED}">9am &amp; 11am · Main hall · Kids programme available</p></div>
    </article>
    <article style="display:flex;gap:12px;padding:14px;border:1px solid ${LINE};border-radius:16px;background:#fff">
      <span style="display:grid;place-items:center;flex:0 0 46px;height:46px;border-radius:13px;background:#FDF4E3;color:#B4761A;font-size:11px;font-weight:800;line-height:1.1;text-align:center">WED<br/>24</span>
      <div><h3 style="margin:0;font-size:13.5px;color:#0F2E2A">Community night</h3><p style="margin:3px 0 0;font-size:12px;line-height:1.5;color:${MUTED}">6:30pm · Shared meal · Bring something to the table</p></div>
    </article>
    <article style="display:flex;gap:12px;padding:14px;border:1px solid ${LINE};border-radius:16px;background:#fff">
      <span style="display:grid;place-items:center;flex:0 0 46px;height:46px;border-radius:13px;background:#EEF0FF;color:#4F46E5;font-size:11px;font-weight:800;line-height:1.1;text-align:center">FRI<br/>26</span>
      <div><h3 style="margin:0;font-size:13.5px;color:#0F2E2A">Youth connect</h3><p style="margin:3px 0 0;font-size:12px;line-height:1.5;color:${MUTED}">7pm · Games, food and a short talk</p></div>
    </article>
  </div>
</section>
<section style="margin:20px;padding:26px 22px;border-radius:22px;background:#0F766E;text-align:center;color:#fff">
  <h2 style="margin:0;font-size:21px;letter-spacing:-0.02em">Give with joy</h2>
  <p style="margin:8px auto 0;max-width:300px;font-size:12.5px;line-height:1.6;color:rgba(255,255,255,0.8)">Your generosity keeps the doors open and the table full.</p>
  <a href="#" style="display:inline-block;margin-top:16px;padding:12px 24px;border-radius:999px;background:#fff;color:#0F766E;font-size:13px;font-weight:800;text-decoration:none">Give online</a>
</section>
<footer style="padding:26px 20px;border-top:1px solid ${LINE};background:#fff;text-align:center">
  <strong style="font-size:14px;color:#0F2E2A;letter-spacing:-0.02em">Gather</strong>
  <p style="margin:6px 0 0;font-size:11.5px;color:#8A8A99">14 Long Street, Cape Town · hello@gather.church</p>
</footer>`,
  css: baseCss('#FBFDFC'),
};

const waitlist = {
  id: 'waitlist',
  name: 'Waitlist',
  tagline: 'Coming soon capture',
  category: 'Launch',
  accent: '#5B8CFF',
  accentSoft: '#EAF0FF',
  dark: true,
  preview: 'linear-gradient(135deg,#0B1020 0%,#141C36 55%,#5B8CFF 130%)',
  html: `
<header style="display:flex;align-items:center;justify-content:space-between;gap:12px;padding:18px 20px;background:#0B1020;color:#fff">
  <strong style="font-size:16px;letter-spacing:-0.02em">Halo</strong>
  <span style="padding:5px 11px;border-radius:999px;border:1px solid rgba(255,255,255,0.18);font-size:10.5px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:rgba(255,255,255,0.7)">Private beta</span>
</header>
<section style="padding:clamp(45px,7vw,64px) 20px 54px;background:radial-gradient(120% 90% at 50% 0%,#1B2649 0%,#0B1020 62%);text-align:center;color:#fff">
  <p style="margin:0 0 14px;font-size:11px;font-weight:800;letter-spacing:0.18em;text-transform:uppercase;color:#5B8CFF">Coming spring 2026</p>
  <h1 style="margin:0;font-size:clamp(26px,8vw,38px);line-height:1.04;letter-spacing:-0.04em">A quieter inbox<br/>is almost here.</h1>
  <p style="margin:16px auto 0;max-width:340px;font-size:14px;line-height:1.65;color:rgba(255,255,255,0.65)">Halo sorts the noise, surfaces what matters and gives you back your mornings. Join the waitlist for early access.</p>
  <form style="display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin:26px auto 0;max-width:420px">
    <input type="email" placeholder="you@example.com" style="flex:1 1 220px;padding:13px 15px;border:1px solid rgba(255,255,255,0.16);border-radius:12px;background:rgba(255,255,255,0.06);color:#fff;font-size:13.5px" />
    <button type="submit" style="padding:13px 22px;border:0;border-radius:12px;background:#5B8CFF;color:#fff;font-size:13px;font-weight:800;cursor:pointer">Join waitlist</button>
  </form>
  <p style="margin:12px 0 0;font-size:11px;color:rgba(255,255,255,0.45)">No spam. One email when your invite is ready.</p>
  <div style="display:flex;flex-wrap:wrap;gap:18px;justify-content:center;margin-top:40px;font-size:11.5px;color:rgba(255,255,255,0.5)">
    <span>✓ 2,400+ on the list</span>
    <span>✓ Free during beta</span>
    <span>✓ iOS, Android &amp; web</span>
  </div>
  <div style="height:170px;margin:32px auto 0;max-width:440px;border-radius:18px;overflow:hidden;border:1px solid rgba(255,255,255,0.1)">${img('photo-1517336714731-489689fd1ca8', 'Halo running on a laptop', 800)}</div>
</section>
<section style="padding:clamp(21px,7vw,30px) 20px;background:#0E1428;color:#fff">
  <h2 style="margin:0 0 16px;font-size:18px;letter-spacing:-0.02em;text-align:center">What you get</h2>
  <div style="display:flex;flex-wrap:wrap;gap:12px">
    <div style="flex:1 1 180px;padding:18px;border:1px solid rgba(255,255,255,0.09);border-radius:16px;background:rgba(255,255,255,0.03)">
      <p style="margin:0;font-size:20px">◎</p>
      <h3 style="margin:10px 0 0;font-size:13.5px">Focus mode</h3>
      <p style="margin:4px 0 0;font-size:12px;line-height:1.6;color:rgba(255,255,255,0.55)">Only the mail that needs you, when it needs you.</p>
    </div>
    <div style="flex:1 1 180px;padding:18px;border:1px solid rgba(255,255,255,0.09);border-radius:16px;background:rgba(255,255,255,0.03)">
      <p style="margin:0;font-size:20px">◈</p>
      <h3 style="margin:10px 0 0;font-size:13.5px">Smart digests</h3>
      <p style="margin:4px 0 0;font-size:12px;line-height:1.6;color:rgba(255,255,255,0.55)">Everything low-priority, once a day.</p>
    </div>
    <div style="flex:1 1 180px;padding:18px;border:1px solid rgba(255,255,255,0.09);border-radius:16px;background:rgba(255,255,255,0.03)">
      <p style="margin:0;font-size:20px">✦</p>
      <h3 style="margin:10px 0 0;font-size:13.5px">Private by default</h3>
      <p style="margin:4px 0 0;font-size:12px;line-height:1.6;color:rgba(255,255,255,0.55)">No ads, no scanning, no selling your attention.</p>
    </div>
  </div>
</section>
<footer style="padding:24px 20px;background:#0B1020;text-align:center">
  <p style="margin:0;font-size:11px;color:rgba(255,255,255,0.4)">© 2026 Halo Labs · hello@halo.app</p>
</footer>`,
  css: baseCss('#0B1020'),
};

export const CLASSIC_TEMPLATES = [launch, store, studio, table, gather, waitlist];
