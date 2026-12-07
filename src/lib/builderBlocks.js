/**
 * Mobile-first building blocks for the GrapesJS canvas.
 *
 * Every block carries inline styles so the exported HTML keeps its look inside
 * the published site and inside a compiled mobile/desktop binary, where the
 * app's Tailwind bundle is not present.
 */

const FONT = "Inter, system-ui, -apple-system, 'Segoe UI', sans-serif";
const INK = '#0F0F1A';
const MUTED = '#5B5B6B';
const PRIMARY = '#4F46E5';
const LINE = '#ECECF2';
const SOFT = '#F7F7FB';

export const CANVAS_FRAME_STYLE = `
  * { box-sizing: border-box; }
  html { scroll-behavior: smooth; }
  body {
    margin: 0;
    font-family: ${FONT};
    background: #F7F7FB;
    color: ${INK};
    -webkit-font-smoothing: antialiased;
    text-rendering: optimizeLegibility;
  }
  a { color: ${PRIMARY}; }
  img { max-width: 100%; }
  ::selection { background: rgba(79, 70, 229, 0.18); }
  ::-webkit-scrollbar { width: 8px; height: 8px; }
  ::-webkit-scrollbar-thumb { background: rgba(15, 15, 26, 0.14); border-radius: 999px; }
  /* The drop marker lives inside the canvas frame, so it is themed here rather
     than from the editor's stylesheet: a crisp accent line instead of the
     library's green. GrapesJS already slides it between positions. */
  .gjs-placeholder.horizontal { border-color: transparent #4F46E5 !important; }
  .gjs-placeholder.vertical { border-color: #4F46E5 transparent !important; }
  .gjs-placeholder-int { background-color: #4F46E5 !important; border-radius: 3px; }
`;

export const STARTER_CSS = `
* { box-sizing: border-box; }
body { margin: 0; font-family: ${FONT}; background: ${SOFT}; color: ${INK}; -webkit-font-smoothing: antialiased; }
a { color: ${PRIMARY}; }
img { max-width: 100%; }
`;

const headerBlock = `
<header style="display:flex;align-items:center;justify-content:space-between;gap:12px;padding:16px 20px;background:#ffffff;border-bottom:1px solid ${LINE}">
  <strong style="font-size:17px;letter-spacing:-0.02em;color:${INK}">My App</strong>
  <nav style="display:inline-flex;gap:16px;font-size:13px;font-weight:600">
    <a href="#" style="color:${MUTED};text-decoration:none">Home</a>
    <a href="#" style="color:${MUTED};text-decoration:none">Shop</a>
    <a href="#" style="color:${MUTED};text-decoration:none">Contact</a>
  </nav>
</header>`;

const heroBlock = `
<section style="padding:44px 20px 36px;background:linear-gradient(160deg,#EEF0FF 0%,#F8F7FF 58%,#FFF8EC 100%);text-align:center">
  <p style="margin:0 0 10px;font-size:11.5px;font-weight:800;letter-spacing:0.16em;text-transform:uppercase;color:${PRIMARY}">Welcome</p>
  <h1 style="margin:0;font-size:32px;line-height:1.1;letter-spacing:-0.03em;color:${INK}">Build something people love</h1>
  <p style="margin:12px auto 0;max-width:340px;font-size:14.5px;line-height:1.6;color:${MUTED}">A clean, mobile-first starting point. Drag blocks in, edit the copy, then publish and compile.</p>
  <a href="#" style="display:inline-block;margin-top:22px;padding:13px 26px;border-radius:999px;background:${PRIMARY};color:#ffffff;font-size:14px;font-weight:700;text-decoration:none;box-shadow:0 10px 22px -12px rgba(79,70,229,0.7)">Get started</a>
</section>`;

const featuresBlock = `
<section style="padding:28px 20px 10px">
  <h2 style="margin:0 0 6px;font-size:20px;letter-spacing:-0.02em;color:${INK}">Everything you need</h2>
  <p style="margin:0 0 16px;font-size:13px;line-height:1.6;color:${MUTED}">A few words on why this matters.</p>
  <div style="display:flex;flex-wrap:wrap;gap:12px">
    <article style="flex:1 1 210px;padding:18px;border:1px solid ${LINE};border-radius:18px;background:#ffffff">
      <span style="display:grid;place-items:center;width:40px;height:40px;border-radius:13px;background:#EEF0FF;color:${PRIMARY};font-weight:800">1</span>
      <h3 style="margin:12px 0 0;font-size:14.5px;color:${INK}">Fast by default</h3>
      <p style="margin:5px 0 0;font-size:12.5px;line-height:1.6;color:${MUTED}">A light page that opens instantly on a phone.</p>
    </article>
    <article style="flex:1 1 210px;padding:18px;border:1px solid ${LINE};border-radius:18px;background:#ffffff">
      <span style="display:grid;place-items:center;width:40px;height:40px;border-radius:13px;background:#E8F7EF;color:#12805C;font-weight:800">2</span>
      <h3 style="margin:12px 0 0;font-size:14.5px;color:${INK}">Works offline</h3>
      <p style="margin:5px 0 0;font-size:12.5px;line-height:1.6;color:${MUTED}">Bundle the site into the app when there is no connection.</p>
    </article>
    <article style="flex:1 1 210px;padding:18px;border:1px solid ${LINE};border-radius:18px;background:#ffffff">
      <span style="display:grid;place-items:center;width:40px;height:40px;border-radius:13px;background:#FFF4E5;color:#B4761A;font-weight:800">3</span>
      <h3 style="margin:12px 0 0;font-size:14.5px;color:${INK}">Ship everywhere</h3>
      <p style="margin:5px 0 0;font-size:12.5px;line-height:1.6;color:${MUTED}">One design becomes an Android, Windows, macOS and Linux app.</p>
    </article>
  </div>
</section>`;

const footerBlock = `
<footer style="margin-top:22px;padding:30px 20px 26px;border-top:1px solid ${LINE};background:#ffffff">
  <div style="display:flex;flex-wrap:wrap;gap:20px;justify-content:space-between">
    <div style="flex:1 1 200px">
      <strong style="font-size:15px;letter-spacing:-0.02em;color:${INK}">My App</strong>
      <p style="margin:6px 0 0;font-size:12px;line-height:1.6;color:${MUTED}">A short line about what you do.</p>
    </div>
    <nav style="display:flex;gap:22px;font-size:12.5px;font-weight:600">
      <a href="#" style="color:${MUTED};text-decoration:none">Home</a>
      <a href="#" style="color:${MUTED};text-decoration:none">Shop</a>
      <a href="#" style="color:${MUTED};text-decoration:none">Contact</a>
    </nav>
  </div>
  <p style="margin:20px 0 0;font-size:11.5px;color:#8A8A99">© 2026 My App. All rights reserved.</p>
</footer>`;

export const STARTER_HTML = `${headerBlock}\n${heroBlock}\n${featuresBlock}\n${footerBlock}`;

const icon = (paths) =>
  `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${paths}</svg>`;

const bannerBlock = `
<div style="display:flex;align-items:center;justify-content:center;gap:8px;padding:9px 16px;background:${INK};color:#ffffff;text-align:center;font-size:11.5px;font-weight:600">
  <span>Free shipping on orders over $50</span>
  <span style="opacity:0.7">→</span>
</div>`;

const heroSplitBlock = `
<section style="padding:36px 20px;background:#ffffff">
  <div style="display:flex;flex-wrap:wrap;gap:26px;align-items:center">
    <div style="flex:1 1 280px">
      <p style="display:inline-block;margin:0 0 12px;padding:5px 10px;border-radius:999px;background:#EEF0FF;color:${PRIMARY};font-size:10.5px;font-weight:800;letter-spacing:0.1em;text-transform:uppercase">New</p>
      <h1 style="margin:0;font-size:31px;line-height:1.1;letter-spacing:-0.03em;color:${INK}">A calmer way to get things done</h1>
      <p style="margin:12px 0 0;max-width:360px;font-size:14px;line-height:1.65;color:${MUTED}">Explain the outcome in one clear sentence, then invite people to try it.</p>
      <div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:20px">
        <a href="#" style="padding:12px 22px;border-radius:999px;background:${PRIMARY};color:#ffffff;font-size:13.5px;font-weight:700;text-decoration:none">Start free</a>
        <a href="#" style="padding:12px 22px;border-radius:999px;border:1px solid ${LINE};color:${INK};font-size:13.5px;font-weight:700;text-decoration:none">See how it works</a>
      </div>
      <div style="display:flex;align-items:center;gap:10px;margin-top:20px">
        <span style="display:flex">
          <span style="width:26px;height:26px;border-radius:999px;background:#C7D2FE;border:2px solid #fff;margin-left:-6px"></span>
          <span style="width:26px;height:26px;border-radius:999px;background:#FBCFE8;border:2px solid #fff;margin-left:-6px"></span>
          <span style="width:26px;height:26px;border-radius:999px;background:#BBF7D0;border:2px solid #fff;margin-left:-6px"></span>
        </span>
        <span style="font-size:11.5px;font-weight:600;color:${MUTED}">Loved by 2,000+ teams</span>
      </div>
    </div>
    <div style="flex:1 1 280px;aspect-ratio:4/3;border-radius:22px;background:linear-gradient(135deg,#E8EAFF 0%,#FDE7D8 100%);box-shadow:0 24px 50px -32px rgba(40,30,100,0.55)"></div>
  </div>
</section>`;

const statsBlock = `
<section style="padding:24px 20px;background:${INK}">
  <div style="display:flex;flex-wrap:wrap;gap:18px;justify-content:space-between">
    <div style="flex:1 1 120px;text-align:center">
      <p style="margin:0;font-size:26px;font-weight:800;letter-spacing:-0.03em;color:#ffffff">12k</p>
      <p style="margin:4px 0 0;font-size:11px;font-weight:600;letter-spacing:0.08em;text-transform:uppercase;color:rgba(255,255,255,0.6)">Downloads</p>
    </div>
    <div style="flex:1 1 120px;text-align:center">
      <p style="margin:0;font-size:26px;font-weight:800;letter-spacing:-0.03em;color:#ffffff">4.9</p>
      <p style="margin:4px 0 0;font-size:11px;font-weight:600;letter-spacing:0.08em;text-transform:uppercase;color:rgba(255,255,255,0.6)">Rating</p>
    </div>
    <div style="flex:1 1 120px;text-align:center">
      <p style="margin:0;font-size:26px;font-weight:800;letter-spacing:-0.03em;color:#ffffff">99%</p>
      <p style="margin:4px 0 0;font-size:11px;font-weight:600;letter-spacing:0.08em;text-transform:uppercase;color:rgba(255,255,255,0.6)">Uptime</p>
    </div>
  </div>
</section>`;

const testimonialsBlock = `
<section style="padding:30px 20px">
  <h2 style="margin:0 0 16px;font-size:20px;letter-spacing:-0.02em;color:${INK}">What people say</h2>
  <div style="display:flex;flex-wrap:wrap;gap:12px">
    <figure style="flex:1 1 240px;margin:0;padding:18px;border:1px solid ${LINE};border-radius:18px;background:#ffffff">
      <p style="margin:0;font-size:13.5px;line-height:1.65;color:${INK}">“This changed how we launch. We shipped our app in a weekend.”</p>
      <figcaption style="display:flex;align-items:center;gap:10px;margin-top:14px">
        <span style="display:grid;place-items:center;width:32px;height:32px;border-radius:999px;background:#EEF0FF;color:${PRIMARY};font-size:11px;font-weight:800">AM</span>
        <span><span style="display:block;font-size:12px;font-weight:700;color:${INK}">Ava M.</span><span style="display:block;font-size:11px;color:${MUTED}">Founder, Northwind</span></span>
      </figcaption>
    </figure>
    <figure style="flex:1 1 240px;margin:0;padding:18px;border:1px solid ${LINE};border-radius:18px;background:#ffffff">
      <p style="margin:0;font-size:13.5px;line-height:1.65;color:${INK}">“Clean, quick, and my customers actually use it every day.”</p>
      <figcaption style="display:flex;align-items:center;gap:10px;margin-top:14px">
        <span style="display:grid;place-items:center;width:32px;height:32px;border-radius:999px;background:#E8F7EF;color:#12805C;font-size:11px;font-weight:800">JT</span>
        <span><span style="display:block;font-size:12px;font-weight:700;color:${INK}">Jon T.</span><span style="display:block;font-size:11px;color:${MUTED}">Owner, Field Coffee</span></span>
      </figcaption>
    </figure>
  </div>
</section>`;

const pricingBlock = `
<section style="padding:30px 20px;background:#ffffff">
  <h2 style="margin:0 0 4px;font-size:20px;letter-spacing:-0.02em;color:${INK}">Simple pricing</h2>
  <p style="margin:0 0 16px;font-size:13px;color:${MUTED}">Pick a plan and change it whenever you like.</p>
  <div style="display:flex;flex-wrap:wrap;gap:12px">
    <article style="flex:1 1 210px;padding:20px;border:1px solid ${LINE};border-radius:18px;background:${SOFT}">
      <p style="margin:0;font-size:11px;font-weight:800;letter-spacing:0.1em;text-transform:uppercase;color:${MUTED}">Starter</p>
      <p style="margin:8px 0 0;font-size:28px;font-weight:800;letter-spacing:-0.03em;color:${INK}">$0</p>
      <p style="margin:4px 0 0;font-size:12px;color:${MUTED}">Free forever</p>
      <a href="#" style="display:block;margin-top:16px;padding:11px;border-radius:12px;border:1px solid ${LINE};text-align:center;font-size:12.5px;font-weight:700;color:${INK};text-decoration:none">Get started</a>
    </article>
    <article style="flex:1 1 210px;padding:20px;border-radius:18px;background:${INK};box-shadow:0 22px 44px -30px rgba(15,15,26,0.8)">
      <p style="margin:0;font-size:11px;font-weight:800;letter-spacing:0.1em;text-transform:uppercase;color:rgba(255,255,255,0.6)">Pro</p>
      <p style="margin:8px 0 0;font-size:28px;font-weight:800;letter-spacing:-0.03em;color:#ffffff">$19</p>
      <p style="margin:4px 0 0;font-size:12px;color:rgba(255,255,255,0.7)">per month</p>
      <a href="#" style="display:block;margin-top:16px;padding:11px;border-radius:12px;background:${PRIMARY};text-align:center;font-size:12.5px;font-weight:700;color:#ffffff;text-decoration:none">Choose Pro</a>
    </article>
  </div>
</section>`;

const faqBlock = `
<section style="padding:28px 20px">
  <h2 style="margin:0 0 14px;font-size:20px;letter-spacing:-0.02em;color:${INK}">Questions, answered</h2>
  <details open style="padding:14px 16px;border:1px solid ${LINE};border-radius:14px;background:#ffffff">
    <summary style="cursor:pointer;font-size:13.5px;font-weight:700;color:${INK}">How does publishing work?</summary>
    <p style="margin:8px 0 0;font-size:12.5px;line-height:1.6;color:${MUTED}">Publish from the editor and your page gets a live address you can share right away.</p>
  </details>
  <details style="margin-top:10px;padding:14px 16px;border:1px solid ${LINE};border-radius:14px;background:#ffffff">
    <summary style="cursor:pointer;font-size:13.5px;font-weight:700;color:${INK}">Can I compile an app from this design?</summary>
    <p style="margin:8px 0 0;font-size:12.5px;line-height:1.6;color:${MUTED}">Yes. The same design can be wrapped into Android, Windows, macOS and Linux builds.</p>
  </details>
  <details style="margin-top:10px;padding:14px 16px;border:1px solid ${LINE};border-radius:14px;background:#ffffff">
    <summary style="cursor:pointer;font-size:13.5px;font-weight:700;color:${INK}">Do I need to know how to code?</summary>
    <p style="margin:8px 0 0;font-size:12.5px;line-height:1.6;color:${MUTED}">Not at all — drag blocks, edit the text and publish.</p>
  </details>
</section>`;

const galleryBlock = `
<section style="padding:26px 20px">
  <div style="display:flex;align-items:end;justify-content:space-between;gap:10px">
    <h2 style="margin:0;font-size:20px;letter-spacing:-0.02em;color:${INK}">Recent work</h2>
    <a href="#" style="font-size:11.5px;font-weight:700;color:${PRIMARY};text-decoration:none">View all →</a>
  </div>
  <div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:14px">
    <div style="flex:1 1 140px;aspect-ratio:1;border-radius:16px;background:linear-gradient(135deg,#DCE4FF,#F5D9E8)"></div>
    <div style="flex:1 1 140px;aspect-ratio:1;border-radius:16px;background:linear-gradient(135deg,#FFE7CE,#FFD1D1)"></div>
    <div style="flex:1 1 140px;aspect-ratio:1;border-radius:16px;background:linear-gradient(135deg,#D7F5E6,#CDEBFF)"></div>
  </div>
</section>`;

const teamBlock = `
<section style="padding:28px 20px;background:#ffffff">
  <h2 style="margin:0 0 16px;font-size:20px;letter-spacing:-0.02em;color:${INK}">The people behind it</h2>
  <div style="display:flex;flex-wrap:wrap;gap:14px">
    <div style="flex:1 1 130px;text-align:center">
      <div style="width:64px;height:64px;margin:0 auto;border-radius:999px;background:linear-gradient(135deg,#C7D2FE,#A5B4FC)"></div>
      <p style="margin:10px 0 0;font-size:13px;font-weight:700;color:${INK}">Maya Chen</p>
      <p style="margin:2px 0 0;font-size:11px;color:${MUTED}">Design</p>
    </div>
    <div style="flex:1 1 130px;text-align:center">
      <div style="width:64px;height:64px;margin:0 auto;border-radius:999px;background:linear-gradient(135deg,#FBCFE8,#F9A8D4)"></div>
      <p style="margin:10px 0 0;font-size:13px;font-weight:700;color:${INK}">Noah Reed</p>
      <p style="margin:2px 0 0;font-size:11px;color:${MUTED}">Engineering</p>
    </div>
    <div style="flex:1 1 130px;text-align:center">
      <div style="width:64px;height:64px;margin:0 auto;border-radius:999px;background:linear-gradient(135deg,#BBF7D0,#86EFAC)"></div>
      <p style="margin:10px 0 0;font-size:13px;font-weight:700;color:${INK}">Lena Ortiz</p>
      <p style="margin:2px 0 0;font-size:11px;color:${MUTED}">Growth</p>
    </div>
  </div>
</section>`;

const logosBlock = `
<section style="padding:20px 20px 8px;text-align:center">
  <p style="margin:0 0 12px;font-size:10.5px;font-weight:800;letter-spacing:0.14em;text-transform:uppercase;color:#8A8A99">Trusted by teams at</p>
  <div style="display:flex;flex-wrap:wrap;gap:22px;align-items:center;justify-content:center;font-size:14px;font-weight:800;letter-spacing:-0.02em;color:#B4B4C2">
    <span>Northwind</span><span>Acme</span><span>Lumen</span><span>Orbit</span><span>Kite</span>
  </div>
</section>`;

const ctaBlock = `
<section style="margin:20px;padding:28px 22px;border-radius:22px;background:linear-gradient(140deg,#4F46E5,#6D5BFF);text-align:center;color:#ffffff">
  <h2 style="margin:0;font-size:22px;letter-spacing:-0.02em">Ready when you are</h2>
  <p style="margin:8px auto 0;max-width:300px;font-size:13px;line-height:1.55;color:rgba(255,255,255,0.85)">Add your own headline and invite people in.</p>
  <a href="#" style="display:inline-block;margin-top:16px;padding:12px 24px;border-radius:999px;background:#ffffff;color:${PRIMARY};font-size:13px;font-weight:800;text-decoration:none">Start now</a>
</section>`;

const quoteBlock = `
<section style="padding:30px 22px;text-align:center">
  <p style="margin:0;font-size:20px;line-height:1.45;font-weight:600;letter-spacing:-0.02em;color:${INK}">“The best products feel obvious. That is the whole job.”</p>
  <p style="margin:12px 0 0;font-size:11.5px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:${MUTED}">Someone you admire</p>
</section>`;

const productGridBlock = `
<section style="padding:26px 20px">
  <div style="display:flex;align-items:end;justify-content:space-between;gap:10px">
    <h2 style="margin:0;font-size:20px;letter-spacing:-0.02em;color:${INK}">Shop the collection</h2>
    <a href="#" style="font-size:11.5px;font-weight:700;color:${PRIMARY};text-decoration:none">See all →</a>
  </div>
  <div style="display:flex;flex-wrap:wrap;gap:12px;margin-top:14px">
    <article style="flex:1 1 150px;overflow:hidden;border:1px solid ${LINE};border-radius:16px;background:#ffffff">
      <div style="height:130px;background:linear-gradient(135deg,#FFE0D6,#FFC9B5)"></div>
      <div style="padding:12px"><p style="margin:0;font-size:12.5px;font-weight:700;color:${INK}">Everyday tote</p><p style="margin:3px 0 0;font-size:12px;color:${MUTED}">$38.00</p></div>
    </article>
    <article style="flex:1 1 150px;overflow:hidden;border:1px solid ${LINE};border-radius:16px;background:#ffffff">
      <div style="height:130px;background:linear-gradient(135deg,#DDE7FF,#C3D4FF)"></div>
      <div style="padding:12px"><p style="margin:0;font-size:12.5px;font-weight:700;color:${INK}">Studio mug</p><p style="margin:3px 0 0;font-size:12px;color:${MUTED}">$22.00</p></div>
    </article>
    <article style="flex:1 1 150px;overflow:hidden;border:1px solid ${LINE};border-radius:16px;background:#ffffff">
      <div style="height:130px;background:linear-gradient(135deg,#DDF7E9,#BFF0D6)"></div>
      <div style="padding:12px"><p style="margin:0;font-size:12.5px;font-weight:700;color:${INK}">Field cap</p><p style="margin:3px 0 0;font-size:12px;color:${MUTED}">$29.00</p></div>
    </article>
  </div>
</section>`;

const menuBlock = `
<section style="padding:26px 20px;background:#ffffff">
  <h2 style="margin:0 0 4px;font-size:20px;letter-spacing:-0.02em;color:${INK}">Today’s menu</h2>
  <p style="margin:0 0 14px;font-size:12.5px;color:${MUTED}">Fresh, simple, made to order.</p>
  <div style="display:flex;justify-content:space-between;gap:12px;padding:12px 0;border-bottom:1px solid ${LINE}">
    <div><p style="margin:0;font-size:13.5px;font-weight:700;color:${INK}">Sourdough &amp; eggs</p><p style="margin:2px 0 0;font-size:11.5px;color:${MUTED}">Slow egg, herbs, chilli oil</p></div>
    <p style="margin:0;font-size:13.5px;font-weight:700;color:${INK}">$14</p>
  </div>
  <div style="display:flex;justify-content:space-between;gap:12px;padding:12px 0;border-bottom:1px solid ${LINE}">
    <div><p style="margin:0;font-size:13.5px;font-weight:700;color:${INK}">Harvest bowl</p><p style="margin:2px 0 0;font-size:11.5px;color:${MUTED}">Roast veg, grains, tahini</p></div>
    <p style="margin:0;font-size:13.5px;font-weight:700;color:${INK}">$16</p>
  </div>
  <div style="display:flex;justify-content:space-between;gap:12px;padding:12px 0">
    <div><p style="margin:0;font-size:13.5px;font-weight:700;color:${INK}">Flat white</p><p style="margin:2px 0 0;font-size:11.5px;color:${MUTED}">House blend, oat available</p></div>
    <p style="margin:0;font-size:13.5px;font-weight:700;color:${INK}">$4.5</p>
  </div>
</section>`;

const newsletterBlock = `
<section style="margin:20px;padding:24px 20px;border-radius:20px;background:#EEF0FF">
  <h2 style="margin:0;font-size:19px;letter-spacing:-0.02em;color:${INK}">Get the good stuff</h2>
  <p style="margin:6px 0 0;font-size:12.5px;line-height:1.6;color:${MUTED}">One short email a month. No noise.</p>
  <form data-form-id="newsletter" data-form-type="newsletter" data-form-name="Newsletter" style="display:flex;flex-wrap:wrap;gap:8px;margin-top:14px">
    <input type="email" name="email" placeholder="you@example.com" style="flex:1 1 180px;padding:11px 13px;border:1px solid #DCDCF0;border-radius:12px;font-size:13px;color:${INK};background:#ffffff" />
    <button type="submit" style="padding:11px 20px;border:0;border-radius:12px;background:${INK};color:#ffffff;font-size:12.5px;font-weight:700;cursor:pointer">Subscribe</button>
  </form>
</section>`;

const videoBlock = `
<section style="padding:8px 20px 18px">
  <div style="position:relative;aspect-ratio:16/9;border-radius:18px;background:linear-gradient(140deg,#1F2033,#0F0F1A);display:grid;place-items:center">
    <span style="display:grid;place-items:center;width:54px;height:54px;border-radius:999px;background:rgba(255,255,255,0.92);color:${INK};font-size:18px">▶</span>
    <span style="position:absolute;left:14px;bottom:12px;font-size:11px;font-weight:600;color:rgba(255,255,255,0.75)">Product tour · 2 min</span>
  </div>
</section>`;

const contactFormBlock = `
<section style="padding:8px 20px 22px">
  <form data-form-id="contact" data-form-name="Contact form" style="display:grid;gap:10px;padding:20px;border:1px solid ${LINE};border-radius:20px;background:#ffffff">
    <h3 style="margin:0 0 2px;font-size:17px;color:${INK}">Stay in touch</h3>
    <p style="margin:0 0 4px;font-size:12px;line-height:1.6;color:${MUTED}">We reply within one working day.</p>
    <input type="text" name="name" placeholder="Your name" style="width:100%;padding:11px 13px;border:1px solid ${LINE};border-radius:12px;font-size:13.5px;color:${INK};background:#FAFAFD" />
    <input type="email" name="email" placeholder="you@example.com" style="width:100%;padding:11px 13px;border:1px solid ${LINE};border-radius:12px;font-size:13.5px;color:${INK};background:#FAFAFD" />
    <textarea name="message" placeholder="How can we help?" rows="3" style="width:100%;padding:11px 13px;border:1px solid ${LINE};border-radius:12px;font-size:13.5px;color:${INK};background:#FAFAFD;resize:vertical"></textarea>
    <button type="submit" style="width:100%;padding:12px;border:0;border-radius:12px;background:${PRIMARY};color:#ffffff;font-size:13.5px;font-weight:700;cursor:pointer">Send message</button>
  </form>
</section>`;

const cardBlock = `
<section style="padding:26px 20px;background:${SOFT}">
  <div style="max-width:420px;margin:0 auto;padding:24px;border:1px solid ${LINE};border-radius:20px;background:#ffffff;box-shadow:0 18px 40px -32px rgba(40,30,100,0.45)">
    <span style="display:inline-block;padding:5px 10px;border-radius:999px;background:#EEF0FF;color:${PRIMARY};font-size:10px;font-weight:800;letter-spacing:0.1em;text-transform:uppercase">Guide</span>
    <h3 style="margin:12px 0 0;font-size:18px;line-height:1.25;letter-spacing:-0.02em;color:${INK}">A card that holds its own</h3>
    <p style="margin:8px 0 0;font-size:13px;line-height:1.65;color:${MUTED}">Drop a title, a short description and an action into this panel.</p>
    <a href="#" style="display:inline-block;margin-top:16px;font-size:12.5px;font-weight:700;color:${PRIMARY};text-decoration:none">Read more →</a>
  </div>
</section>`;

const bentoBlock = `
<section style="padding:26px 20px">
  <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:10px">
    <div style="grid-column:1/-1;padding:20px;border-radius:18px;background:linear-gradient(135deg,#4F46E5,#7C6BFF);color:#ffffff">
      <p style="margin:0;font-size:10px;font-weight:800;letter-spacing:0.14em;text-transform:uppercase;opacity:0.75">Overview</p>
      <h3 style="margin:8px 0 0;font-size:20px;letter-spacing:-0.02em">Everything in one view</h3>
      <p style="margin:6px 0 0;font-size:12.5px;line-height:1.6;color:rgba(255,255,255,0.82)">A wide tile for the headline, smaller tiles for the details.</p>
    </div>
    <div style="padding:16px;border:1px solid ${LINE};border-radius:18px;background:#ffffff">
      <p style="margin:0;font-size:24px;font-weight:800;letter-spacing:-0.03em;color:${PRIMARY}">12k</p>
      <p style="margin:2px 0 0;font-size:11px;font-weight:600;color:${MUTED}">Members</p>
    </div>
    <div style="padding:16px;border:1px solid ${LINE};border-radius:18px;background:#ffffff">
      <p style="margin:0;font-size:24px;font-weight:800;letter-spacing:-0.03em;color:#12805C">98%</p>
      <p style="margin:2px 0 0;font-size:11px;font-weight:600;color:${MUTED}">Satisfied</p>
    </div>
    <div style="grid-column:1/-1;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;padding:16px;border:1px solid ${LINE};border-radius:18px;background:${SOFT}">
      <p style="margin:0;font-size:13px;font-weight:700;color:${INK}">Ready to see it for yourself?</p>
      <a href="#" style="padding:9px 16px;border-radius:999px;background:${INK};color:#ffffff;font-size:11.5px;font-weight:700;text-decoration:none">Take the tour</a>
    </div>
  </div>
</section>`;

const stepsBlock = `
<section style="padding:28px 20px;background:#ffffff">
  <h2 style="margin:0 0 4px;font-size:20px;letter-spacing:-0.02em;color:${INK}">How it works</h2>
  <p style="margin:0 0 18px;font-size:13px;color:${MUTED}">Three steps from idea to live page.</p>
  <div style="display:grid;gap:14px">
    <div style="display:flex;gap:14px">
      <span style="display:grid;place-items:center;flex:none;width:34px;height:34px;border-radius:999px;background:${PRIMARY};color:#ffffff;font-size:12px;font-weight:800">1</span>
      <div><h3 style="margin:2px 0 0;font-size:14px;color:${INK}">Pick a starting point</h3><p style="margin:4px 0 0;font-size:12.5px;line-height:1.6;color:${MUTED}">Choose a template or drag blocks onto a blank page.</p></div>
    </div>
    <div style="display:flex;gap:14px">
      <span style="display:grid;place-items:center;flex:none;width:34px;height:34px;border-radius:999px;background:#EEF0FF;color:${PRIMARY};font-size:12px;font-weight:800">2</span>
      <div><h3 style="margin:2px 0 0;font-size:14px;color:${INK}">Make it yours</h3><p style="margin:4px 0 0;font-size:12.5px;line-height:1.6;color:${MUTED}">Edit copy, swap images and fine-tune the styling.</p></div>
    </div>
    <div style="display:flex;gap:14px">
      <span style="display:grid;place-items:center;flex:none;width:34px;height:34px;border-radius:999px;background:#EEF0FF;color:${PRIMARY};font-size:12px;font-weight:800">3</span>
      <div><h3 style="margin:2px 0 0;font-size:14px;color:${INK}">Publish and share</h3><p style="margin:4px 0 0;font-size:12.5px;line-height:1.6;color:${MUTED}">Get a live address, then compile an app from the same design.</p></div>
    </div>
  </div>
</section>`;

const timelineBlock = `
<section style="padding:28px 20px">
  <h2 style="margin:0 0 18px;font-size:20px;letter-spacing:-0.02em;color:${INK}">The story so far</h2>
  <div style="position:relative;padding-left:22px;border-left:2px solid ${LINE}">
    <div style="position:relative;padding-bottom:18px">
      <span style="position:absolute;left:-29px;top:2px;width:12px;height:12px;border-radius:999px;background:${PRIMARY};border:2px solid #ffffff"></span>
      <p style="margin:0;font-size:10.5px;font-weight:800;letter-spacing:0.1em;text-transform:uppercase;color:${PRIMARY}">2024</p>
      <h3 style="margin:4px 0 0;font-size:14.5px;color:${INK}">The first version</h3>
      <p style="margin:4px 0 0;font-size:12.5px;line-height:1.6;color:${MUTED}">A small launch with one clear promise.</p>
    </div>
    <div style="position:relative;padding-bottom:18px">
      <span style="position:absolute;left:-29px;top:2px;width:12px;height:12px;border-radius:999px;background:#C7D2FE;border:2px solid #ffffff"></span>
      <p style="margin:0;font-size:10.5px;font-weight:800;letter-spacing:0.1em;text-transform:uppercase;color:${MUTED}">2025</p>
      <h3 style="margin:4px 0 0;font-size:14.5px;color:${INK}">Growing with the community</h3>
      <p style="margin:4px 0 0;font-size:12.5px;line-height:1.6;color:${MUTED}">New features shaped by the people using it.</p>
    </div>
    <div style="position:relative">
      <span style="position:absolute;left:-29px;top:2px;width:12px;height:12px;border-radius:999px;background:#C7D2FE;border:2px solid #ffffff"></span>
      <p style="margin:0;font-size:10.5px;font-weight:800;letter-spacing:0.1em;text-transform:uppercase;color:${MUTED}">Today</p>
      <h3 style="margin:4px 0 0;font-size:14.5px;color:${INK}">Where we are now</h3>
      <p style="margin:4px 0 0;font-size:12.5px;line-height:1.6;color:${MUTED}">The same idea, grown into something bigger.</p>
    </div>
  </div>
</section>`;

const iconRowBlock = `
<section style="padding:28px 20px;background:#ffffff">
  <div style="display:flex;flex-wrap:wrap;gap:14px">
    <div style="flex:1 1 150px">
      <span style="display:grid;place-items:center;width:42px;height:42px;border-radius:13px;background:#EEF0FF;color:${PRIMARY}">${icon('<path d="M13 2 3 14h7l-1 8 10-12h-7l1-8Z"/>')}</span>
      <h3 style="margin:12px 0 0;font-size:14px;color:${INK}">Fast</h3>
      <p style="margin:4px 0 0;font-size:12.5px;line-height:1.6;color:${MUTED}">Loads in a blink, even on a slow connection.</p>
    </div>
    <div style="flex:1 1 150px">
      <span style="display:grid;place-items:center;width:42px;height:42px;border-radius:13px;background:#E8F7EF;color:#12805C">${icon('<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6l-8-3Z"/><path d="m9 12 2 2 4-4"/>')}</span>
      <h3 style="margin:12px 0 0;font-size:14px;color:${INK}">Secure</h3>
      <p style="margin:4px 0 0;font-size:12.5px;line-height:1.6;color:${MUTED}">Private by default, with nothing extra to configure.</p>
    </div>
    <div style="flex:1 1 150px">
      <span style="display:grid;place-items:center;width:42px;height:42px;border-radius:13px;background:#FFF4E5;color:#B4761A">${icon('<path d="M12 20V10M18 20V4M6 20v-4"/>')}</span>
      <h3 style="margin:12px 0 0;font-size:14px;color:${INK}">Measurable</h3>
      <p style="margin:4px 0 0;font-size:12.5px;line-height:1.6;color:${MUTED}">See what people use and improve from there.</p>
    </div>
  </div>
</section>`;

const tableBlock = `
<section style="padding:28px 20px">
  <h2 style="margin:0 0 4px;font-size:20px;letter-spacing:-0.02em;color:${INK}">Compare the plans</h2>
  <p style="margin:0 0 16px;font-size:12.5px;color:${MUTED}">A quick look at what each plan includes.</p>
  <div style="overflow-x:auto;border:1px solid ${LINE};border-radius:16px;background:#ffffff">
    <table style="width:100%;border-collapse:collapse;font-size:12.5px;color:${INK}">
      <thead>
        <tr style="background:${SOFT}">
          <th style="padding:11px 14px;text-align:left;font-size:11px;font-weight:800;letter-spacing:0.08em;text-transform:uppercase;color:${MUTED}">Feature</th>
          <th style="padding:11px 14px;text-align:center;font-size:11px;font-weight:800;letter-spacing:0.08em;text-transform:uppercase;color:${MUTED}">Starter</th>
          <th style="padding:11px 14px;text-align:center;font-size:11px;font-weight:800;letter-spacing:0.08em;text-transform:uppercase;color:${PRIMARY}">Pro</th>
        </tr>
      </thead>
      <tbody>
        <tr style="border-top:1px solid ${LINE}"><td style="padding:11px 14px">Pages</td><td style="padding:11px 14px;text-align:center;color:${MUTED}">3</td><td style="padding:11px 14px;text-align:center;font-weight:700">Unlimited</td></tr>
        <tr style="border-top:1px solid ${LINE}"><td style="padding:11px 14px">Custom domain</td><td style="padding:11px 14px;text-align:center;color:${MUTED}">—</td><td style="padding:11px 14px;text-align:center;font-weight:700">Included</td></tr>
        <tr style="border-top:1px solid ${LINE}"><td style="padding:11px 14px">App builds</td><td style="padding:11px 14px;text-align:center;color:${MUTED}">—</td><td style="padding:11px 14px;text-align:center;font-weight:700">Included</td></tr>
        <tr style="border-top:1px solid ${LINE}"><td style="padding:11px 14px">Support</td><td style="padding:11px 14px;text-align:center;color:${MUTED}">Email</td><td style="padding:11px 14px;text-align:center;font-weight:700">Priority</td></tr>
      </tbody>
    </table>
  </div>
</section>`;

const pricing3Block = `
<section style="padding:28px 20px;background:#ffffff">
  <h2 style="margin:0 0 4px;font-size:20px;letter-spacing:-0.02em;color:${INK}">Plans for every stage</h2>
  <p style="margin:0 0 18px;font-size:13px;color:${MUTED}">Start small and upgrade when you are ready.</p>
  <div style="display:flex;flex-wrap:wrap;gap:12px">
    <article style="flex:1 1 170px;padding:20px;border:1px solid ${LINE};border-radius:18px;background:${SOFT}">
      <p style="margin:0;font-size:11px;font-weight:800;letter-spacing:0.1em;text-transform:uppercase;color:${MUTED}">Starter</p>
      <p style="margin:8px 0 0;font-size:26px;font-weight:800;letter-spacing:-0.03em;color:${INK}">$0</p>
      <p style="margin:2px 0 0;font-size:12px;color:${MUTED}">Free forever</p>
      <a href="#" style="display:block;margin-top:16px;padding:10px;border-radius:12px;border:1px solid ${LINE};text-align:center;font-size:12.5px;font-weight:700;color:${INK};text-decoration:none">Get started</a>
    </article>
    <article style="flex:1 1 170px;padding:20px;border-radius:18px;background:${INK};box-shadow:0 22px 44px -30px rgba(15,15,26,0.8)">
      <p style="margin:0;font-size:11px;font-weight:800;letter-spacing:0.1em;text-transform:uppercase;color:rgba(255,255,255,0.6)">Studio</p>
      <p style="margin:8px 0 0;font-size:26px;font-weight:800;letter-spacing:-0.03em;color:#ffffff">$19</p>
      <p style="margin:2px 0 0;font-size:12px;color:rgba(255,255,255,0.7)">per month</p>
      <a href="#" style="display:block;margin-top:16px;padding:10px;border-radius:12px;background:${PRIMARY};text-align:center;font-size:12.5px;font-weight:700;color:#ffffff;text-decoration:none">Choose Studio</a>
    </article>
    <article style="flex:1 1 170px;padding:20px;border:1px solid ${LINE};border-radius:18px;background:${SOFT}">
      <p style="margin:0;font-size:11px;font-weight:800;letter-spacing:0.1em;text-transform:uppercase;color:${MUTED}">Scale</p>
      <p style="margin:8px 0 0;font-size:26px;font-weight:800;letter-spacing:-0.03em;color:${INK}">$49</p>
      <p style="margin:2px 0 0;font-size:12px;color:${MUTED}">per month</p>
      <a href="#" style="display:block;margin-top:16px;padding:10px;border-radius:12px;border:1px solid ${LINE};text-align:center;font-size:12.5px;font-weight:700;color:${INK};text-decoration:none">Talk to us</a>
    </article>
  </div>
</section>`;

const blogBlock = `
<section style="padding:28px 20px">
  <div style="display:flex;align-items:end;justify-content:space-between;gap:10px">
    <h2 style="margin:0;font-size:20px;letter-spacing:-0.02em;color:${INK}">From the journal</h2>
    <a href="#" style="font-size:11.5px;font-weight:700;color:${PRIMARY};text-decoration:none">All posts →</a>
  </div>
  <div style="display:flex;flex-wrap:wrap;gap:12px;margin-top:16px">
    <article style="flex:1 1 180px;overflow:hidden;border:1px solid ${LINE};border-radius:16px;background:#ffffff">
      <div style="height:96px;background:linear-gradient(135deg,#DCE4FF,#F5D9E8)"></div>
      <div style="padding:14px">
        <p style="margin:0;font-size:10px;font-weight:800;letter-spacing:0.1em;text-transform:uppercase;color:${PRIMARY}">Design</p>
        <h3 style="margin:6px 0 0;font-size:13.5px;line-height:1.35;color:${INK}">A quieter approach to layout</h3>
        <p style="margin:6px 0 0;font-size:11.5px;color:${MUTED}">4 min read</p>
      </div>
    </article>
    <article style="flex:1 1 180px;overflow:hidden;border:1px solid ${LINE};border-radius:16px;background:#ffffff">
      <div style="height:96px;background:linear-gradient(135deg,#D7F5E6,#CDEBFF)"></div>
      <div style="padding:14px">
        <p style="margin:0;font-size:10px;font-weight:800;letter-spacing:0.1em;text-transform:uppercase;color:#12805C">Build</p>
        <h3 style="margin:6px 0 0;font-size:13.5px;line-height:1.35;color:${INK}">Shipping a page in an afternoon</h3>
        <p style="margin:6px 0 0;font-size:11.5px;color:${MUTED}">6 min read</p>
      </div>
    </article>
    <article style="flex:1 1 180px;overflow:hidden;border:1px solid ${LINE};border-radius:16px;background:#ffffff">
      <div style="height:96px;background:linear-gradient(135deg,#FFE7CE,#FFD1D1)"></div>
      <div style="padding:14px">
        <p style="margin:0;font-size:10px;font-weight:800;letter-spacing:0.1em;text-transform:uppercase;color:#B4761A">Growth</p>
        <h3 style="margin:6px 0 0;font-size:13.5px;line-height:1.35;color:${INK}">What the first 100 visitors taught us</h3>
        <p style="margin:6px 0 0;font-size:11.5px;color:${MUTED}">5 min read</p>
      </div>
    </article>
  </div>
</section>`;

const countdownBlock = `
<section style="margin:20px;padding:28px 22px;border-radius:22px;background:linear-gradient(150deg,#1A1830,#0E0D1C);text-align:center;color:#ffffff">
  <p style="margin:0;font-size:10.5px;font-weight:800;letter-spacing:0.16em;text-transform:uppercase;color:#A5B4FC">Launching soon</p>
  <h2 style="margin:10px 0 0;font-size:23px;letter-spacing:-0.02em">Something good is coming</h2>
  <div style="display:flex;flex-wrap:wrap;justify-content:center;gap:8px;margin-top:18px">
    <div style="min-width:58px;padding:10px 8px;border-radius:12px;background:rgba(255,255,255,0.08)"><p style="margin:0;font-size:20px;font-weight:800">06</p><p style="margin:2px 0 0;font-size:9px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;color:rgba(255,255,255,0.6)">Days</p></div>
    <div style="min-width:58px;padding:10px 8px;border-radius:12px;background:rgba(255,255,255,0.08)"><p style="margin:0;font-size:20px;font-weight:800">12</p><p style="margin:2px 0 0;font-size:9px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;color:rgba(255,255,255,0.6)">Hours</p></div>
    <div style="min-width:58px;padding:10px 8px;border-radius:12px;background:rgba(255,255,255,0.08)"><p style="margin:0;font-size:20px;font-weight:800">45</p><p style="margin:2px 0 0;font-size:9px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;color:rgba(255,255,255,0.6)">Minutes</p></div>
    <div style="min-width:58px;padding:10px 8px;border-radius:12px;background:rgba(255,255,255,0.08)"><p style="margin:0;font-size:20px;font-weight:800">30</p><p style="margin:2px 0 0;font-size:9px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;color:rgba(255,255,255,0.6)">Seconds</p></div>
  </div>
  <a href="#" style="display:inline-block;margin-top:18px;padding:11px 22px;border-radius:999px;background:#ffffff;color:#1A1830;font-size:12.5px;font-weight:800;text-decoration:none">Join the waitlist</a>
</section>`;

const contactCardsBlock = `
<section style="padding:28px 20px;background:#ffffff">
  <h2 style="margin:0 0 4px;font-size:20px;letter-spacing:-0.02em;color:${INK}">Ways to reach us</h2>
  <p style="margin:0 0 16px;font-size:12.5px;color:${MUTED}">Pick whatever is easiest — we answer quickly.</p>
  <div style="display:flex;flex-wrap:wrap;gap:12px">
    <div style="flex:1 1 160px;padding:16px;border:1px solid ${LINE};border-radius:16px;background:${SOFT}">
      <span style="display:grid;place-items:center;width:36px;height:36px;border-radius:11px;background:#EEF0FF;color:${PRIMARY}">${icon('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>')}</span>
      <p style="margin:12px 0 0;font-size:12.5px;font-weight:700;color:${INK}">Email</p>
      <p style="margin:2px 0 0;font-size:11.5px;color:${MUTED}">hello@example.com</p>
    </div>
    <div style="flex:1 1 160px;padding:16px;border:1px solid ${LINE};border-radius:16px;background:${SOFT}">
      <span style="display:grid;place-items:center;width:36px;height:36px;border-radius:11px;background:#E8F7EF;color:#12805C">${icon('<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2Z"/>')}</span>
      <p style="margin:12px 0 0;font-size:12.5px;font-weight:700;color:${INK}">Phone</p>
      <p style="margin:2px 0 0;font-size:11.5px;color:${MUTED}">+1 (555) 010-2040</p>
    </div>
    <div style="flex:1 1 160px;padding:16px;border:1px solid ${LINE};border-radius:16px;background:${SOFT}">
      <span style="display:grid;place-items:center;width:36px;height:36px;border-radius:11px;background:#FFF4E5;color:#B4761A">${icon('<path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>')}</span>
      <p style="margin:12px 0 0;font-size:12.5px;font-weight:700;color:${INK}">Studio</p>
      <p style="margin:2px 0 0;font-size:11.5px;color:${MUTED}">14 Market Street, Cape Town</p>
    </div>
  </div>
</section>`;

const heroVideoBlock = `
<section style="padding:36px 20px;background:linear-gradient(150deg,#141329,#0B0A16);color:#ffffff;text-align:center">
  <p style="margin:0;font-size:10.5px;font-weight:800;letter-spacing:0.16em;text-transform:uppercase;color:#A5B4FC">Watch the film</p>
  <h1 style="margin:12px auto 0;max-width:420px;font-size:31px;line-height:1.1;letter-spacing:-0.03em">See how it all comes together</h1>
  <p style="margin:10px auto 0;max-width:340px;font-size:13.5px;line-height:1.65;color:rgba(255,255,255,0.72)">A two-minute look behind the scenes, then try it for yourself.</p>
  <div style="position:relative;max-width:460px;margin:22px auto 0;aspect-ratio:16/9;border-radius:18px;overflow:hidden;background:linear-gradient(140deg,#2B2A44,#151426)">
    <div style="position:absolute;inset:0;background:radial-gradient(circle at 50% 40%,rgba(124,107,255,0.35),transparent 60%)"></div>
    <span style="position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);display:grid;place-items:center;width:54px;height:54px;border-radius:999px;background:rgba(255,255,255,0.94);color:#141329;font-size:18px">▶</span>
  </div>
  <div style="display:flex;flex-wrap:wrap;justify-content:center;gap:10px;margin-top:20px">
    <a href="#" style="padding:12px 22px;border-radius:999px;background:#ffffff;color:#141329;font-size:13px;font-weight:800;text-decoration:none">Start free</a>
    <a href="#" style="padding:12px 22px;border-radius:999px;border:1px solid rgba(255,255,255,0.25);color:#ffffff;font-size:13px;font-weight:700;text-decoration:none">Book a demo</a>
  </div>
</section>`;

const loginBlock = `
<section style="padding:30px 20px;background:${SOFT}">
  <form style="max-width:340px;margin:0 auto;padding:24px;border:1px solid ${LINE};border-radius:20px;background:#ffffff;box-shadow:0 22px 50px -38px rgba(40,30,100,0.5)">
    <h2 style="margin:0;font-size:19px;letter-spacing:-0.02em;color:${INK}">Welcome back</h2>
    <p style="margin:6px 0 0;font-size:12.5px;line-height:1.6;color:${MUTED}">Sign in to pick up where you left off.</p>
    <div style="display:grid;gap:8px;margin-top:16px">
      <input type="email" placeholder="you@example.com" style="width:100%;padding:11px 13px;border:1px solid ${LINE};border-radius:12px;font-size:13px;color:${INK};background:#FAFAFD" />
      <input type="password" placeholder="Password" style="width:100%;padding:11px 13px;border:1px solid ${LINE};border-radius:12px;font-size:13px;color:${INK};background:#FAFAFD" />
    </div>
    <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:10px">
      <label style="display:inline-flex;align-items:center;gap:6px;font-size:11.5px;color:${MUTED}"><input type="checkbox" style="accent-color:${PRIMARY}" /> Remember me</label>
      <a href="#" style="font-size:11.5px;font-weight:700;color:${PRIMARY};text-decoration:none">Forgot?</a>
    </div>
    <button type="submit" style="width:100%;margin-top:14px;padding:12px;border:0;border-radius:12px;background:${PRIMARY};color:#ffffff;font-size:13.5px;font-weight:700;cursor:pointer">Sign in</button>
    <p style="margin:14px 0 0;text-align:center;font-size:11.5px;color:${MUTED}">New here? <a href="#" style="font-weight:700;color:${PRIMARY};text-decoration:none">Create an account</a></p>
  </form>
</section>`;

const waitlistBlock = `
<section style="margin:20px;padding:28px 22px;border-radius:22px;background:linear-gradient(140deg,#4F46E5,#7C6BFF);color:#ffffff;text-align:center">
  <p style="margin:0;font-size:10.5px;font-weight:800;letter-spacing:0.16em;text-transform:uppercase;color:rgba(255,255,255,0.7)">Early access</p>
  <h2 style="margin:10px 0 0;font-size:22px;letter-spacing:-0.02em">Be first in line</h2>
  <p style="margin:8px auto 0;max-width:320px;font-size:12.5px;line-height:1.6;color:rgba(255,255,255,0.82)">Join the list and we will send one email when the doors open.</p>
  <form data-form-id="waitlist" data-form-type="newsletter" data-form-name="Waitlist" style="display:flex;flex-wrap:wrap;justify-content:center;gap:8px;max-width:380px;margin:18px auto 0">
    <input type="email" name="email" placeholder="you@example.com" style="flex:1 1 180px;padding:11px 14px;border:0;border-radius:12px;font-size:13px;color:${INK};background:#ffffff" />
    <button type="submit" style="padding:11px 20px;border:0;border-radius:12px;background:${INK};color:#ffffff;font-size:12.5px;font-weight:700;cursor:pointer">Join waitlist</button>
  </form>
  <p style="margin:12px 0 0;font-size:11px;color:rgba(255,255,255,0.7)">No spam. Leave whenever you like.</p>
</section>`;

const productFeatureBlock = `
<section style="padding:28px 20px;background:#ffffff">
  <div style="display:flex;flex-wrap:wrap;gap:20px;align-items:center">
    <div style="flex:1 1 220px;aspect-ratio:4/3;border-radius:18px;background:linear-gradient(135deg,#FFE0D6,#FFC9B5)"></div>
    <div style="flex:1 1 220px">
      <p style="margin:0;font-size:10.5px;font-weight:800;letter-spacing:0.14em;text-transform:uppercase;color:${PRIMARY}">New arrival</p>
      <h2 style="margin:10px 0 0;font-size:23px;letter-spacing:-0.02em;color:${INK}">The everyday tote</h2>
      <p style="margin:8px 0 0;font-size:13px;line-height:1.65;color:${MUTED}">Heavyweight canvas, a wide opening and a pocket for the small things.</p>
      <div style="display:flex;align-items:baseline;gap:8px;margin-top:14px">
        <span style="font-size:20px;font-weight:800;color:${INK}">$38.00</span>
        <span style="font-size:12.5px;color:${MUTED};text-decoration:line-through">$48.00</span>
      </div>
      <div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:16px">
        <a href="#" style="padding:12px 22px;border-radius:999px;background:${INK};color:#ffffff;font-size:12.5px;font-weight:700;text-decoration:none">Add to cart</a>
        <a href="#" style="padding:12px 22px;border-radius:999px;border:1px solid ${LINE};color:${INK};font-size:12.5px;font-weight:700;text-decoration:none">Details</a>
      </div>
    </div>
  </div>
</section>`;

const appShellBlock = `
<section style="padding:22px 18px;background:${SOFT}">
  <div style="display:flex;flex-wrap:wrap;gap:14px">
    <aside style="flex:1 1 170px;max-width:220px;padding:14px;border:1px solid ${LINE};border-radius:18px;background:#ffffff">
      <div style="display:flex;align-items:center;gap:9px;padding-bottom:11px;border-bottom:1px solid ${LINE}">
        <span style="display:grid;place-items:center;width:26px;height:26px;border-radius:8px;background:${PRIMARY};color:#ffffff;font-size:11px;font-weight:800">A</span>
        <strong style="font-size:13px;letter-spacing:-0.02em;color:${INK}">Acme</strong>
      </div>
      <nav style="display:grid;gap:3px;margin-top:10px;font-size:12px">
        <a href="#" style="padding:8px 10px;border-radius:9px;background:#EEF0FF;color:${PRIMARY};font-weight:700;text-decoration:none">Dashboard</a>
        <a href="#" style="padding:8px 10px;border-radius:9px;color:${MUTED};font-weight:600;text-decoration:none">Projects</a>
        <a href="#" style="padding:8px 10px;border-radius:9px;color:${MUTED};font-weight:600;text-decoration:none">Reports</a>
        <a href="#" style="padding:8px 10px;border-radius:9px;color:${MUTED};font-weight:600;text-decoration:none">Settings</a>
      </nav>
      <div style="display:flex;align-items:center;gap:8px;margin-top:14px;padding-top:12px;border-top:1px solid ${LINE}">
        <span style="display:grid;place-items:center;width:30px;height:30px;border-radius:999px;background:#EEF0FF;color:${PRIMARY};font-size:10.5px;font-weight:800">AR</span>
        <div>
          <p style="margin:0;font-size:12px;font-weight:700;color:${INK}">Ava Reed</p>
          <p style="margin:1px 0 0;font-size:10.5px;color:${MUTED}">Owner</p>
        </div>
      </div>
    </aside>
    <div style="flex:3 1 250px;min-width:0">
      <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px">
        <div>
          <p style="margin:0;font-size:10px;font-weight:800;letter-spacing:0.14em;text-transform:uppercase;color:${MUTED}">Dashboard</p>
          <h2 style="margin:6px 0 0;font-size:21px;letter-spacing:-0.02em;color:${INK}">Overview</h2>
        </div>
        <a href="#" style="padding:10px 18px;border-radius:999px;background:${PRIMARY};color:#ffffff;font-size:12.5px;font-weight:700;text-decoration:none">New project</a>
      </div>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(110px,1fr));gap:9px;margin-top:14px">
        <div style="padding:12px;border:1px solid ${LINE};border-radius:14px;background:#ffffff">
          <p style="margin:0;font-size:10.5px;font-weight:700;color:${MUTED}">Active</p>
          <p style="margin:4px 0 0;font-size:20px;font-weight:800;letter-spacing:-0.03em;color:${INK}">24</p>
        </div>
        <div style="padding:12px;border:1px solid ${LINE};border-radius:14px;background:#ffffff">
          <p style="margin:0;font-size:10.5px;font-weight:700;color:${MUTED}">Done</p>
          <p style="margin:4px 0 0;font-size:20px;font-weight:800;letter-spacing:-0.03em;color:${INK}">186</p>
        </div>
        <div style="padding:12px;border:1px solid ${LINE};border-radius:14px;background:#ffffff">
          <p style="margin:0;font-size:10.5px;font-weight:700;color:${MUTED}">Team</p>
          <p style="margin:4px 0 0;font-size:20px;font-weight:800;letter-spacing:-0.03em;color:${INK}">9</p>
        </div>
      </div>
      <div style="margin-top:10px;padding:16px;border:1px solid ${LINE};border-radius:16px;background:#ffffff">
        <p style="margin:0;font-size:12.5px;font-weight:700;color:${INK}">Recent activity</p>
        <p style="margin:6px 0 0;font-size:12px;line-height:1.6;color:${MUTED}">Drop blocks into the main area to build this screen.</p>
      </div>
    </div>
  </div>
</section>`;

const appTopbarBlock = `
<header style="display:flex;flex-wrap:wrap;align-items:center;gap:12px;padding:13px 18px;background:#ffffff;border-bottom:1px solid ${LINE}">
  <div style="display:flex;align-items:center;gap:8px">
    <span style="display:grid;place-items:center;width:28px;height:28px;border-radius:9px;background:${PRIMARY};color:#ffffff;font-size:11px;font-weight:800">A</span>
    <strong style="font-size:14px;letter-spacing:-0.02em;color:${INK}">Acme</strong>
  </div>
  <nav style="display:flex;gap:14px;font-size:12px;font-weight:600">
    <a href="#" style="padding-bottom:3px;border-bottom:2px solid ${PRIMARY};color:${INK};text-decoration:none">Overview</a>
    <a href="#" style="padding-bottom:3px;color:${MUTED};text-decoration:none">Projects</a>
    <a href="#" style="padding-bottom:3px;color:${MUTED};text-decoration:none">Team</a>
  </nav>
  <div style="flex:1 1 140px;padding:8px 11px;border:1px solid ${LINE};border-radius:10px;background:${SOFT};font-size:11.5px;color:#8A8A99">Search anything</div>
  <div style="display:flex;align-items:center;gap:8px">
    <span style="display:grid;place-items:center;width:30px;height:30px;border-radius:999px;background:#EEF0FF;color:${PRIMARY};font-size:10.5px;font-weight:800">AR</span>
    <a href="#" style="font-size:11.5px;font-weight:700;color:${MUTED};text-decoration:none">Sign out</a>
  </div>
</header>`;

const appPageHeaderBlock = `
<section style="padding:22px 18px 18px;background:${SOFT}">
  <p style="margin:0;font-size:10.5px;font-weight:700;color:#8A8A99">Workspace / Projects</p>
  <div style="display:flex;flex-wrap:wrap;align-items:flex-end;justify-content:space-between;gap:12px;margin-top:8px">
    <div>
      <h1 style="margin:0;font-size:24px;letter-spacing:-0.03em;color:${INK}">Projects</h1>
      <p style="margin:6px 0 0;font-size:12.5px;line-height:1.6;color:${MUTED}">Everything your team is building right now.</p>
    </div>
    <div style="display:flex;flex-wrap:wrap;gap:8px">
      <a href="#" style="padding:10px 16px;border:1px solid ${LINE};border-radius:10px;background:#ffffff;color:${INK};font-size:12px;font-weight:700;text-decoration:none">Export</a>
      <a href="#" style="padding:10px 16px;border-radius:10px;background:${PRIMARY};color:#ffffff;font-size:12px;font-weight:700;text-decoration:none">New project</a>
    </div>
  </div>
</section>`;

const appTabsBlock = `
<section style="padding:16px 18px;background:#ffffff;border-bottom:1px solid ${LINE}">
  <div style="display:flex;flex-wrap:wrap;gap:4px;border-bottom:1px solid ${LINE}">
    <a href="#" style="padding:9px 12px;border-bottom:2px solid ${PRIMARY};color:${INK};font-size:12.5px;font-weight:700;text-decoration:none">Overview</a>
    <a href="#" style="padding:9px 12px;border-bottom:2px solid transparent;color:${MUTED};font-size:12.5px;font-weight:600;text-decoration:none">Activity</a>
    <a href="#" style="padding:9px 12px;border-bottom:2px solid transparent;color:${MUTED};font-size:12.5px;font-weight:600;text-decoration:none">Members</a>
    <a href="#" style="padding:9px 12px;border-bottom:2px solid transparent;color:${MUTED};font-size:12.5px;font-weight:600;text-decoration:none">Settings</a>
  </div>
  <p style="margin:12px 0 0;font-size:12.5px;line-height:1.6;color:${MUTED}">Content for the selected tab goes here.</p>
</section>`;

const appBottomNavBlock = `
<nav style="display:grid;grid-template-columns:repeat(4,1fr);gap:2px;padding:10px 8px;background:#ffffff;border-top:1px solid ${LINE}">
  <a href="#" style="display:grid;justify-items:center;gap:4px;padding:6px 4px;border-radius:12px;background:#EEF0FF;color:${PRIMARY};font-size:10px;font-weight:700;text-decoration:none">
    <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5 12 3l9 7.5V21h-6v-6H9v6H3z"/></svg>Home
  </a>
  <a href="#" style="display:grid;justify-items:center;gap:4px;padding:6px 4px;border-radius:12px;color:${MUTED};font-size:10px;font-weight:700;text-decoration:none">
    <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>Search
  </a>
  <a href="#" style="display:grid;justify-items:center;gap:4px;padding:6px 4px;border-radius:12px;color:${MUTED};font-size:10px;font-weight:700;text-decoration:none">
    <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/></svg>Alerts
  </a>
  <a href="#" style="display:grid;justify-items:center;gap:4px;padding:6px 4px;border-radius:12px;color:${MUTED};font-size:10px;font-weight:700;text-decoration:none">
    <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/></svg>Profile
  </a>
</nav>`;

const appFormBlock = `
<section style="padding:22px 18px;background:${SOFT}">
  <div style="max-width:460px;margin:0 auto;padding:18px;border:1px solid ${LINE};border-radius:18px;background:#ffffff">
    <h2 style="margin:0;font-size:17px;letter-spacing:-0.02em;color:${INK}">Profile settings</h2>
    <p style="margin:5px 0 0;font-size:12px;line-height:1.6;color:${MUTED}">Update how your account appears to the team.</p>
    <form style="display:grid;gap:12px;margin-top:16px">
      <label style="display:grid;gap:5px;font-size:11.5px;font-weight:700;color:${INK}">Full name
        <input type="text" value="Ava Reed" style="padding:10px 12px;border:1px solid ${LINE};border-radius:10px;font-size:13px;color:${INK};background:#ffffff" />
      </label>
      <label style="display:grid;gap:5px;font-size:11.5px;font-weight:700;color:${INK}">Email
        <input type="email" value="ava@acme.co" style="padding:10px 12px;border:1px solid ${LINE};border-radius:10px;font-size:13px;color:${INK};background:#ffffff" />
      </label>
      <label style="display:grid;gap:5px;font-size:11.5px;font-weight:700;color:${INK}">Role
        <select style="padding:10px 12px;border:1px solid ${LINE};border-radius:10px;font-size:13px;color:${INK};background:#ffffff">
          <option>Owner</option><option>Member</option><option>Viewer</option>
        </select>
      </label>
      <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;padding:11px 12px;border:1px solid ${LINE};border-radius:10px">
        <div>
          <p style="margin:0;font-size:12px;font-weight:700;color:${INK}">Email notifications</p>
          <p style="margin:3px 0 0;font-size:11px;color:${MUTED}">A weekly summary of activity.</p>
        </div>
        <span style="display:inline-flex;align-items:center;width:38px;height:22px;padding:2px;border-radius:999px;background:${PRIMARY}"><span style="margin-left:auto;width:18px;height:18px;border-radius:999px;background:#ffffff"></span></span>
      </div>
      <div style="display:flex;justify-content:flex-end;gap:8px">
        <button type="button" style="padding:10px 16px;border:1px solid ${LINE};border-radius:10px;background:#ffffff;color:${INK};font-size:12px;font-weight:700;cursor:pointer">Cancel</button>
        <button type="submit" style="padding:10px 16px;border:0;border-radius:10px;background:${PRIMARY};color:#ffffff;font-size:12px;font-weight:700;cursor:pointer">Save changes</button>
      </div>
    </form>
  </div>
</section>`;

const appTableBlock = `
<section style="padding:22px 18px;background:#ffffff">
  <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px">
    <h2 style="margin:0;font-size:18px;letter-spacing:-0.02em;color:${INK}">Team members</h2>
    <a href="#" style="padding:9px 16px;border-radius:10px;background:${PRIMARY};color:#ffffff;font-size:12px;font-weight:700;text-decoration:none">Invite</a>
  </div>
  <div style="margin-top:12px;overflow-x:auto;border:1px solid ${LINE};border-radius:14px">
    <table style="width:100%;min-width:420px;border-collapse:collapse;font-size:12px">
      <thead>
        <tr style="background:${SOFT};text-align:left">
          <th style="padding:10px 12px;font-size:10px;font-weight:800;letter-spacing:0.1em;text-transform:uppercase;color:${MUTED}">Name</th>
          <th style="padding:10px 12px;font-size:10px;font-weight:800;letter-spacing:0.1em;text-transform:uppercase;color:${MUTED}">Role</th>
          <th style="padding:10px 12px;font-size:10px;font-weight:800;letter-spacing:0.1em;text-transform:uppercase;color:${MUTED}">Status</th>
          <th style="padding:10px 12px;font-size:10px;font-weight:800;letter-spacing:0.1em;text-transform:uppercase;color:${MUTED}">Last active</th>
        </tr>
      </thead>
      <tbody>
        <tr style="border-top:1px solid ${LINE}">
          <td style="padding:11px 12px;font-weight:700;color:${INK}">Ava Reed</td>
          <td style="padding:11px 12px;color:${MUTED}">Owner</td>
          <td style="padding:11px 12px"><span style="display:inline-block;padding:3px 9px;border-radius:999px;background:#E8F7EF;color:#12805C;font-size:10px;font-weight:800">Active</span></td>
          <td style="padding:11px 12px;color:${MUTED}">2 min ago</td>
        </tr>
        <tr style="border-top:1px solid ${LINE}">
          <td style="padding:11px 12px;font-weight:700;color:${INK}">Noah Kim</td>
          <td style="padding:11px 12px;color:${MUTED}">Designer</td>
          <td style="padding:11px 12px"><span style="display:inline-block;padding:3px 9px;border-radius:999px;background:#FFF4E5;color:#B4761A;font-size:10px;font-weight:800">Invited</span></td>
          <td style="padding:11px 12px;color:${MUTED}">Yesterday</td>
        </tr>
        <tr style="border-top:1px solid ${LINE}">
          <td style="padding:11px 12px;font-weight:700;color:${INK}">Mia Torres</td>
          <td style="padding:11px 12px;color:${MUTED}">Engineer</td>
          <td style="padding:11px 12px"><span style="display:inline-block;padding:3px 9px;border-radius:999px;background:#E8F7EF;color:#12805C;font-size:10px;font-weight:800">Active</span></td>
          <td style="padding:11px 12px;color:${MUTED}">3 days ago</td>
        </tr>
      </tbody>
    </table>
  </div>
</section>`;

const appSearchBlock = `
<section style="padding:20px 18px;background:#ffffff">
  <div style="display:flex;align-items:center;gap:8px;padding:11px 13px;border:1px solid ${LINE};border-radius:12px;background:${SOFT};color:#8A8A99;font-size:12.5px">
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
    Search projects, people or files
  </div>
  <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:10px">
    <a href="#" style="padding:6px 12px;border-radius:999px;background:${INK};color:#ffffff;font-size:11px;font-weight:700;text-decoration:none">All</a>
    <a href="#" style="padding:6px 12px;border-radius:999px;border:1px solid ${LINE};background:#ffffff;color:${MUTED};font-size:11px;font-weight:600;text-decoration:none">Active</a>
    <a href="#" style="padding:6px 12px;border-radius:999px;border:1px solid ${LINE};background:#ffffff;color:${MUTED};font-size:11px;font-weight:600;text-decoration:none">Archived</a>
    <a href="#" style="padding:6px 12px;border-radius:999px;border:1px solid ${LINE};background:#ffffff;color:${MUTED};font-size:11px;font-weight:600;text-decoration:none">Mine</a>
  </div>
  <p style="margin:12px 0 0;font-size:11.5px;color:${MUTED}">24 results</p>
</section>`;

const appProfileBlock = `
<section style="padding:22px 18px;background:${SOFT}">
  <div style="max-width:420px;margin:0 auto;overflow:hidden;border:1px solid ${LINE};border-radius:18px;background:#ffffff">
    <div style="height:64px;background:linear-gradient(120deg,#EEF0FF,#FFE8DC)"></div>
    <div style="padding:0 18px 18px">
      <span style="display:grid;place-items:center;width:56px;height:56px;margin-top:-28px;border:3px solid #ffffff;border-radius:999px;background:${PRIMARY};color:#ffffff;font-size:16px;font-weight:800">AR</span>
      <h3 style="margin:10px 0 0;font-size:17px;letter-spacing:-0.02em;color:${INK}">Ava Reed</h3>
      <p style="margin:3px 0 0;font-size:12px;color:${MUTED}">Product designer · Cape Town</p>
      <div style="display:flex;gap:18px;margin-top:14px">
        <div><p style="margin:0;font-size:16px;font-weight:800;color:${INK}">128</p><p style="margin:1px 0 0;font-size:10.5px;color:${MUTED}">Projects</p></div>
        <div><p style="margin:0;font-size:16px;font-weight:800;color:${INK}">2.4k</p><p style="margin:1px 0 0;font-size:10.5px;color:${MUTED}">Followers</p></div>
        <div><p style="margin:0;font-size:16px;font-weight:800;color:${INK}">12</p><p style="margin:1px 0 0;font-size:10.5px;color:${MUTED}">Awards</p></div>
      </div>
      <div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:14px">
        <a href="#" style="padding:10px 18px;border-radius:10px;background:${PRIMARY};color:#ffffff;font-size:12px;font-weight:700;text-decoration:none">Follow</a>
        <a href="#" style="padding:10px 18px;border:1px solid ${LINE};border-radius:10px;background:#ffffff;color:${INK};font-size:12px;font-weight:700;text-decoration:none">Message</a>
      </div>
    </div>
  </div>
</section>`;

const appEmptyBlock = `
<section style="padding:28px 18px;background:#ffffff">
  <div style="max-width:360px;margin:0 auto;padding:26px 20px;border:1px dashed ${LINE};border-radius:18px;background:${SOFT};text-align:center">
    <span style="display:inline-grid;place-items:center;width:46px;height:46px;border-radius:14px;background:#EEF0FF;color:${PRIMARY}">
      <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7h6l2 2h10v10H3z"/></svg>
    </span>
    <h3 style="margin:12px 0 0;font-size:16px;letter-spacing:-0.02em;color:${INK}">No projects yet</h3>
    <p style="margin:6px 0 0;font-size:12.5px;line-height:1.6;color:${MUTED}">Create your first project and it will show up here.</p>
    <a href="#" style="display:inline-block;margin-top:16px;padding:11px 20px;border-radius:999px;background:${PRIMARY};color:#ffffff;font-size:12.5px;font-weight:700;text-decoration:none">Create project</a>
  </div>
</section>`;

const appOnboardingBlock = `
<section style="padding:22px 18px;background:#ffffff">
  <div style="padding:18px;border:1px solid ${LINE};border-radius:18px;background:${SOFT}">
    <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px">
      <div>
        <p style="margin:0;font-size:10px;font-weight:800;letter-spacing:0.14em;text-transform:uppercase;color:${PRIMARY}">Getting started</p>
        <h3 style="margin:6px 0 0;font-size:16px;letter-spacing:-0.02em;color:${INK}">Set up your workspace</h3>
      </div>
      <span style="padding:4px 10px;border-radius:999px;background:#ffffff;border:1px solid ${LINE};color:${MUTED};font-size:10.5px;font-weight:800">2 of 4</span>
    </div>
    <div style="height:6px;margin-top:12px;border-radius:999px;background:#E9E9F2;overflow:hidden"><div style="width:50%;height:100%;background:${PRIMARY}"></div></div>
    <ul style="list-style:none;margin:14px 0 0;padding:0;display:grid;gap:8px">
      <li style="display:flex;align-items:center;gap:9px;font-size:12.5px;color:${MUTED};text-decoration:line-through"><span style="display:grid;place-items:center;width:20px;height:20px;border-radius:999px;background:#12805C;color:#ffffff;font-size:11px">✓</span>Create your account</li>
      <li style="display:flex;align-items:center;gap:9px;font-size:12.5px;color:${MUTED};text-decoration:line-through"><span style="display:grid;place-items:center;width:20px;height:20px;border-radius:999px;background:#12805C;color:#ffffff;font-size:11px">✓</span>Invite a teammate</li>
      <li style="display:flex;align-items:center;gap:9px;font-size:12.5px;font-weight:600;color:${INK}"><span style="width:20px;height:20px;border-radius:999px;border:1.5px solid ${LINE};background:#ffffff"></span>Connect a data source</li>
      <li style="display:flex;align-items:center;gap:9px;font-size:12.5px;font-weight:600;color:${INK}"><span style="width:20px;height:20px;border-radius:999px;border:1.5px solid ${LINE};background:#ffffff"></span>Publish your first page</li>
    </ul>
  </div>
</section>`;

const appKpisBlock = `
<section style="padding:22px 18px;background:${SOFT}">
  <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:10px">
    <div style="padding:14px;border:1px solid ${LINE};border-radius:16px;background:#ffffff">
      <p style="margin:0;font-size:10.5px;font-weight:700;color:${MUTED}">Revenue</p>
      <p style="margin:5px 0 0;font-size:21px;font-weight:800;letter-spacing:-0.03em;color:${INK}">$12,480</p>
      <p style="margin:5px 0 0;font-size:10.5px;font-weight:800;color:#12805C">↑ 12.4%</p>
    </div>
    <div style="padding:14px;border:1px solid ${LINE};border-radius:16px;background:#ffffff">
      <p style="margin:0;font-size:10.5px;font-weight:700;color:${MUTED}">Active users</p>
      <p style="margin:5px 0 0;font-size:21px;font-weight:800;letter-spacing:-0.03em;color:${INK}">3,942</p>
      <p style="margin:5px 0 0;font-size:10.5px;font-weight:800;color:#12805C">↑ 4.8%</p>
    </div>
    <div style="padding:14px;border:1px solid ${LINE};border-radius:16px;background:#ffffff">
      <p style="margin:0;font-size:10.5px;font-weight:700;color:${MUTED}">Conversion</p>
      <p style="margin:5px 0 0;font-size:21px;font-weight:800;letter-spacing:-0.03em;color:${INK}">6.2%</p>
      <p style="margin:5px 0 0;font-size:10.5px;font-weight:800;color:#B4761A">↓ 1.1%</p>
    </div>
  </div>
</section>`;

const appBarChartBlock = `
<section style="padding:22px 18px;background:#ffffff">
  <div style="padding:16px;border:1px solid ${LINE};border-radius:18px;background:#ffffff">
    <div style="display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:8px">
      <div>
        <p style="margin:0;font-size:12.5px;font-weight:700;color:${INK}">Weekly revenue</p>
        <p style="margin:3px 0 0;font-size:11px;color:${MUTED}">Last 7 days</p>
      </div>
      <p style="margin:0;font-size:16px;font-weight:800;color:${INK}">$12,480</p>
    </div>
    <div style="display:flex;align-items:flex-end;gap:8px;height:120px;margin-top:16px">
      <div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:6px"><div style="width:100%;height:56px;border-radius:6px 6px 0 0;background:#DDE1FF"></div><span style="font-size:10px;color:${MUTED}">M</span></div>
      <div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:6px"><div style="width:100%;height:78px;border-radius:6px 6px 0 0;background:#DDE1FF"></div><span style="font-size:10px;color:${MUTED}">T</span></div>
      <div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:6px"><div style="width:100%;height:46px;border-radius:6px 6px 0 0;background:#DDE1FF"></div><span style="font-size:10px;color:${MUTED}">W</span></div>
      <div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:6px"><div style="width:100%;height:96px;border-radius:6px 6px 0 0;background:${PRIMARY}"></div><span style="font-size:10px;font-weight:800;color:${INK}">T</span></div>
      <div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:6px"><div style="width:100%;height:70px;border-radius:6px 6px 0 0;background:#DDE1FF"></div><span style="font-size:10px;color:${MUTED}">F</span></div>
      <div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:6px"><div style="width:100%;height:38px;border-radius:6px 6px 0 0;background:#DDE1FF"></div><span style="font-size:10px;color:${MUTED}">S</span></div>
      <div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:6px"><div style="width:100%;height:52px;border-radius:6px 6px 0 0;background:#DDE1FF"></div><span style="font-size:10px;color:${MUTED}">S</span></div>
    </div>
  </div>
</section>`;

const appLineChartBlock = `
<section style="padding:22px 18px;background:#ffffff">
  <div style="padding:16px;border:1px solid ${LINE};border-radius:18px;background:#ffffff">
    <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px">
      <p style="margin:0;font-size:12.5px;font-weight:700;color:${INK}">Growth</p>
      <div style="display:flex;align-items:center;gap:12px;font-size:10.5px;font-weight:700;color:${MUTED}">
        <span style="display:inline-flex;align-items:center;gap:5px"><span style="width:8px;height:8px;border-radius:999px;background:${PRIMARY}"></span>This year</span>
        <span style="display:inline-flex;align-items:center;gap:5px"><span style="width:8px;height:8px;border-radius:999px;background:#DDE1FF"></span>Last year</span>
      </div>
    </div>
    <svg viewBox="0 0 320 110" preserveAspectRatio="none" style="display:block;width:100%;height:120px;margin-top:14px">
      <path d="M0 88 L53 66 L106 76 L160 44 L213 54 L266 26 L320 36 L320 110 L0 110 Z" fill="rgba(79,70,229,0.12)"/>
      <path d="M0 88 L53 66 L106 76 L160 44 L213 54 L266 26 L320 36" fill="none" stroke="${PRIMARY}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M0 96 L53 88 L106 90 L160 72 L213 78 L266 62 L320 68" fill="none" stroke="#C9CDF7" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="4 4"/>
    </svg>
    <div style="display:flex;justify-content:space-between;margin-top:8px;font-size:10px;color:${MUTED}"><span>Jan</span><span>Mar</span><span>May</span><span>Jul</span><span>Sep</span><span>Nov</span></div>
  </div>
</section>`;

const appActivityBlock = `
<section style="padding:22px 18px;background:#ffffff">
  <div style="padding:16px;border:1px solid ${LINE};border-radius:18px;background:#ffffff">
    <div style="display:flex;align-items:center;justify-content:space-between;gap:8px">
      <p style="margin:0;font-size:12.5px;font-weight:700;color:${INK}">Activity</p>
      <a href="#" style="font-size:11px;font-weight:700;color:${PRIMARY};text-decoration:none">View all</a>
    </div>
    <ul style="list-style:none;margin:12px 0 0;padding:0;display:grid;gap:10px">
      <li style="display:flex;align-items:flex-start;gap:10px">
        <span style="display:grid;place-items:center;width:30px;height:30px;border-radius:999px;background:#EEF0FF;color:${PRIMARY};font-size:10.5px;font-weight:800">NK</span>
        <div><p style="margin:0;font-size:12px;line-height:1.5;color:${INK}"><strong>Noah</strong> shared <strong>Brand kit</strong> with the team</p><p style="margin:2px 0 0;font-size:10.5px;color:${MUTED}">12 minutes ago</p></div>
      </li>
      <li style="display:flex;align-items:flex-start;gap:10px">
        <span style="display:grid;place-items:center;width:30px;height:30px;border-radius:999px;background:#E8F7EF;color:#12805C;font-size:10.5px;font-weight:800">MT</span>
        <div><p style="margin:0;font-size:12px;line-height:1.5;color:${INK}"><strong>Mia</strong> closed 3 tasks in <strong>Sprint 12</strong></p><p style="margin:2px 0 0;font-size:10.5px;color:${MUTED}">1 hour ago</p></div>
      </li>
      <li style="display:flex;align-items:flex-start;gap:10px">
        <span style="display:grid;place-items:center;width:30px;height:30px;border-radius:999px;background:#FFF4E5;color:#B4761A;font-size:10.5px;font-weight:800">AR</span>
        <div><p style="margin:0;font-size:12px;line-height:1.5;color:${INK}"><strong>Ava</strong> published <strong>Marketing site</strong></p><p style="margin:2px 0 0;font-size:10.5px;color:${MUTED}">Yesterday</p></div>
      </li>
    </ul>
  </div>
</section>`;

const appGoalsBlock = `
<section style="padding:22px 18px;background:${SOFT}">
  <div style="padding:16px;border:1px solid ${LINE};border-radius:18px;background:#ffffff">
    <div style="display:flex;align-items:center;justify-content:space-between;gap:8px">
      <p style="margin:0;font-size:12.5px;font-weight:700;color:${INK}">Quarterly goals</p>
      <span style="font-size:10.5px;font-weight:700;color:${MUTED}">Q4</span>
    </div>
    <div style="display:grid;gap:12px;margin-top:14px">
      <div>
        <div style="display:flex;justify-content:space-between;font-size:11.5px;font-weight:700;color:${INK}"><span>Revenue target</span><span style="color:${MUTED}">72%</span></div>
        <div style="height:7px;margin-top:6px;border-radius:999px;background:#EDEDF4;overflow:hidden"><div style="width:72%;height:100%;background:${PRIMARY}"></div></div>
      </div>
      <div>
        <div style="display:flex;justify-content:space-between;font-size:11.5px;font-weight:700;color:${INK}"><span>New customers</span><span style="color:${MUTED}">48%</span></div>
        <div style="height:7px;margin-top:6px;border-radius:999px;background:#EDEDF4;overflow:hidden"><div style="width:48%;height:100%;background:#7C74F0"></div></div>
      </div>
      <div>
        <div style="display:flex;justify-content:space-between;font-size:11.5px;font-weight:700;color:${INK}"><span>Retention</span><span style="color:${MUTED}">91%</span></div>
        <div style="height:7px;margin-top:6px;border-radius:999px;background:#EDEDF4;overflow:hidden"><div style="width:91%;height:100%;background:#12805C"></div></div>
      </div>
    </div>
  </div>
</section>`;

export const BUILDER_BLOCKS = [
  {
    id: 'section',
    label: 'Container',
    category: 'Layout',
    hint: 'A padded wrapper',
    keywords: 'section wrapper container',
    media: icon('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18"/>'),
    content: `<section style="padding:24px 20px;background:#ffffff;min-height:72px"><p style="margin:0;font-size:13px;color:${MUTED}">Drop content into this container.</p></section>`,
  },
  {
    id: 'columns',
    label: 'Two columns',
    category: 'Layout',
    hint: 'Side by side, stacks on phones',
    keywords: 'columns grid two split',
    media: icon('<rect x="3" y="4" width="7" height="16" rx="1.5"/><rect x="14" y="4" width="7" height="16" rx="1.5"/>'),
    content: `<section style="display:flex;flex-wrap:wrap;gap:12px;padding:20px;background:#ffffff">
      <div style="flex:1 1 180px;padding:16px;border:1px dashed ${LINE};border-radius:14px;font-size:12.5px;color:${MUTED}">Left column</div>
      <div style="flex:1 1 180px;padding:16px;border:1px dashed ${LINE};border-radius:14px;font-size:12.5px;color:${MUTED}">Right column</div>
    </section>`,
  },
  {
    id: 'columns3',
    label: 'Three columns',
    category: 'Layout',
    hint: 'A responsive row of three',
    keywords: 'columns grid three row',
    media: icon('<rect x="2" y="4" width="5" height="16" rx="1.5"/><rect x="9.5" y="4" width="5" height="16" rx="1.5"/><rect x="17" y="4" width="5" height="16" rx="1.5"/>'),
    content: `<section style="display:flex;flex-wrap:wrap;gap:12px;padding:20px;background:#ffffff">
      <div style="flex:1 1 120px;padding:16px;border:1px dashed ${LINE};border-radius:14px;font-size:12.5px;color:${MUTED}">One</div>
      <div style="flex:1 1 120px;padding:16px;border:1px dashed ${LINE};border-radius:14px;font-size:12.5px;color:${MUTED}">Two</div>
      <div style="flex:1 1 120px;padding:16px;border:1px dashed ${LINE};border-radius:14px;font-size:12.5px;color:${MUTED}">Three</div>
    </section>`,
  },
  {
    id: 'divider',
    label: 'Divider',
    category: 'Layout',
    hint: 'A quiet separator',
    keywords: 'divider line hr separator',
    media: icon('<path d="M3 12h18"/>'),
    content: `<div style="padding:14px 20px"><div style="height:1px;background:${LINE}"></div></div>`,
  },
  {
    id: 'spacer',
    label: 'Spacer',
    category: 'Layout',
    hint: 'Add breathing room',
    keywords: 'spacer space gap height',
    media: icon('<path d="M12 4v16M8 8l4-4 4 4M8 16l4 4 4-4"/>'),
    content: `<div style="height:36px"></div>`,
  },
  {
    id: 'banner',
    label: 'Announcement',
    category: 'Navigation',
    hint: 'A slim promo strip',
    keywords: 'banner announcement promo top bar',
    media: icon('<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M7 12h10"/>'),
    content: bannerBlock,
  },
  {
    id: 'header',
    label: 'Navigation',
    category: 'Navigation',
    hint: 'Logo, links and a call to action',
    keywords: 'header nav navigation menu bar',
    media: icon('<path d="M3 5h18v14H3z"/><path d="M3 9h18"/>'),
    content: headerBlock,
  },
  {
    id: 'hero',
    label: 'Hero',
    category: 'Hero',
    hint: 'Centered headline and button',
    keywords: 'hero headline banner intro',
    media: icon('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 10h10M7 14h6"/>'),
    content: heroBlock,
  },
  {
    id: 'hero-split',
    label: 'Split hero',
    category: 'Hero',
    hint: 'Copy beside a visual',
    keywords: 'hero split image two column intro',
    media: icon('<rect x="2" y="5" width="9" height="14" rx="1.5"/><rect x="13" y="5" width="9" height="14" rx="1.5"/>'),
    content: heroSplitBlock,
  },
  {
    id: 'heading',
    label: 'Heading',
    category: 'Content',
    hint: 'A section title',
    keywords: 'heading title h2 text',
    media: icon('<path d="M5 6h14M12 6v12"/>'),
    content: `<h2 style="margin:0;padding:16px 20px 4px;font-size:23px;line-height:1.25;letter-spacing:-0.02em;color:${INK}">A clear headline</h2>`,
  },
  {
    id: 'paragraph',
    label: 'Paragraph',
    category: 'Content',
    hint: 'A short block of copy',
    keywords: 'paragraph text body copy',
    media: icon('<path d="M4 7h16M4 12h16M4 17h10"/>'),
    content: `<p style="margin:0;padding:8px 20px 16px;font-size:14px;line-height:1.65;color:${MUTED}">Write a short paragraph that explains what this page is for. Keep it friendly and easy to scan on a phone.</p>`,
  },
  {
    id: 'button',
    label: 'Button',
    category: 'Content',
    hint: 'A single call to action',
    keywords: 'button cta link action',
    media: icon('<rect x="4" y="8" width="16" height="8" rx="4"/><path d="M9 12h6"/>'),
    content: `<div style="padding:8px 20px 16px"><a href="#" style="display:inline-block;padding:12px 22px;border-radius:999px;background:${PRIMARY};color:#ffffff;font-size:13.5px;font-weight:700;text-decoration:none">Tap me</a></div>`,
  },
  {
    id: 'features',
    label: 'Feature grid',
    category: 'Content',
    hint: 'Three benefits in a row',
    keywords: 'features benefits grid cards',
    media: icon('<path d="M4 6h16M4 12h16M4 18h16"/><circle cx="2" cy="6" r="1"/>'),
    content: featuresBlock,
  },
  {
    id: 'stats',
    label: 'Stats strip',
    category: 'Content',
    hint: 'Numbers that build trust',
    keywords: 'stats numbers metrics counters',
    media: icon('<path d="M4 19V9M10 19V5M16 19v-7M22 19H2"/>'),
    content: statsBlock,
  },
  {
    id: 'testimonials',
    label: 'Testimonials',
    category: 'Content',
    hint: 'Quotes from happy customers',
    keywords: 'testimonials reviews quotes social proof',
    media: icon('<path d="M8 10H5a3 3 0 0 1 3-3M19 10h-3a3 3 0 0 1 3-3"/><path d="M3 10h5v4a2 2 0 0 1-2 2H3zM16 10h5v4a2 2 0 0 1-2 2h-3z"/>'),
    content: testimonialsBlock,
  },
  {
    id: 'pricing',
    label: 'Pricing',
    category: 'Content',
    hint: 'Two plans, one highlighted',
    keywords: 'pricing plans price subscription',
    media: icon('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M9 20V10"/>'),
    content: pricingBlock,
  },
  {
    id: 'faq',
    label: 'FAQ',
    category: 'Content',
    hint: 'Expandable questions',
    keywords: 'faq questions accordion answers',
    media: icon('<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.7M12 17h.01"/>'),
    content: faqBlock,
  },
  {
    id: 'quote',
    label: 'Big quote',
    category: 'Content',
    hint: 'A statement that lands',
    keywords: 'quote blockquote statement',
    media: icon('<path d="M7 7H4v6h4l-2 4M18 7h-3v6h4l-2 4"/>'),
    content: quoteBlock,
  },
  {
    id: 'team',
    label: 'Team',
    category: 'Content',
    hint: 'Faces behind the brand',
    keywords: 'team people staff avatars about',
    media: icon('<circle cx="9" cy="8" r="3"/><circle cx="17" cy="10" r="2.4"/><path d="M3 20c0-3 2.7-5 6-5s6 2 6 5M15 20c0-2 1-3.5 3-3.5s3 1.5 3 3.5"/>'),
    content: teamBlock,
  },
  {
    id: 'logos',
    label: 'Logo row',
    category: 'Content',
    hint: 'Social proof at a glance',
    keywords: 'logos brands trusted clients row',
    media: icon('<path d="M3 8h6v8H3zM10 8h6v8h-6zM17 8h4v8h-4z"/>'),
    content: logosBlock,
  },
  {
    id: 'cta',
    label: 'Call to action',
    category: 'Content',
    hint: 'A bold closing invitation',
    keywords: 'cta call action banner invite',
    media: icon('<rect x="3" y="6" width="18" height="12" rx="3"/><path d="M9 12h6"/>'),
    content: ctaBlock,
  },
  {
    id: 'products',
    label: 'Product grid',
    category: 'Commerce',
    hint: 'Three items ready to sell',
    keywords: 'products shop store commerce grid items',
    media: icon('<path d="M4 8h16l-1.5 12h-13z"/><path d="M8 8V6a4 4 0 0 1 8 0v2"/>'),
    content: productGridBlock,
  },
  {
    id: 'menu',
    label: 'Menu list',
    category: 'Commerce',
    hint: 'Dishes with prices',
    keywords: 'menu restaurant food price list',
    media: icon('<path d="M5 4v7a2 2 0 0 0 4 0V4M7 11v9M17 4c-2 2-2 5 0 7v9"/>'),
    content: menuBlock,
  },
  {
    id: 'image',
    label: 'Image',
    category: 'Media',
    hint: 'Upload or pick from your media',
    keywords: 'image photo picture media upload',
    media: icon('<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8.5" cy="9.5" r="1.5"/><path d="m21 16-5-5L5 20"/>'),
    // The built-in image component opens the asset manager, which is wired to
    // the builder-assets bucket.
    select: true,
    activate: true,
    content: { type: 'image' },
  },
  {
    id: 'gallery',
    label: 'Gallery',
    category: 'Media',
    hint: 'A tidy grid of visuals',
    keywords: 'gallery images grid photos portfolio',
    media: icon('<rect x="3" y="3" width="8" height="8" rx="1.5"/><rect x="13" y="3" width="8" height="8" rx="1.5"/><rect x="3" y="13" width="8" height="8" rx="1.5"/><rect x="13" y="13" width="8" height="8" rx="1.5"/>'),
    content: galleryBlock,
  },
  {
    id: 'video',
    label: 'Video',
    category: 'Media',
    hint: 'A 16:9 player frame',
    keywords: 'video player media tour',
    media: icon('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m10 9 5 3-5 3z"/>'),
    content: videoBlock,
  },
  {
    id: 'form',
    label: 'Contact form',
    category: 'Forms',
    hint: 'Name, email and a message',
    keywords: 'form contact message email input',
    media: icon('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 9h10M7 13h10M7 17h4"/>'),
    content: contactFormBlock,
  },
  {
    id: 'newsletter',
    label: 'Newsletter',
    category: 'Forms',
    hint: 'Collect email addresses',
    keywords: 'newsletter email signup subscribe form',
    media: icon('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>'),
    content: newsletterBlock,
  },
  {
    id: 'footer',
    label: 'Footer',
    category: 'Navigation',
    hint: 'Links and a sign-off',
    keywords: 'footer bottom links copyright',
    media: icon('<path d="M3 5h18v14H3z"/><path d="M3 15h18"/>'),
    content: footerBlock,
  },
  {
    id: 'card',
    label: 'Card',
    category: 'Layout',
    hint: 'A bordered panel for one idea',
    keywords: 'card panel tile box feature',
    media: icon('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 9h10M7 13h6"/>'),
    content: cardBlock,
  },
  {
    id: 'bento',
    label: 'Bento grid',
    category: 'Layout',
    hint: 'Mixed tiles in one block',
    keywords: 'bento grid tiles mosaic dashboard',
    media: icon('<rect x="3" y="3" width="8" height="8" rx="1.5"/><rect x="13" y="3" width="8" height="4" rx="1.5"/><rect x="13" y="9" width="8" height="12" rx="1.5"/><rect x="3" y="13" width="8" height="8" rx="1.5"/>'),
    content: bentoBlock,
  },
  {
    id: 'steps',
    label: 'Steps',
    category: 'Content',
    hint: 'A numbered process',
    keywords: 'steps process how it works timeline numbered',
    media: icon('<path d="M4 19h4v-4h4v-4h4V7h4"/>'),
    content: stepsBlock,
  },
  {
    id: 'timeline',
    label: 'Timeline',
    category: 'Content',
    hint: 'Milestones down a line',
    keywords: 'timeline history milestones story dates',
    media: icon('<path d="M6 3v18"/><circle cx="6" cy="7" r="2"/><circle cx="6" cy="15" r="2"/><path d="M11 7h7M11 15h7"/>'),
    content: timelineBlock,
  },
  {
    id: 'icon-row',
    label: 'Icon row',
    category: 'Content',
    hint: 'Three features with icons',
    keywords: 'icons features benefits row highlights',
    media: icon('<rect x="3" y="4" width="6" height="6" rx="1.5"/><rect x="15" y="4" width="6" height="6" rx="1.5"/><rect x="9" y="14" width="6" height="6" rx="1.5"/>'),
    content: iconRowBlock,
  },
  {
    id: 'table',
    label: 'Comparison table',
    category: 'Content',
    hint: 'Features side by side',
    keywords: 'table compare comparison features plans grid',
    media: icon('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M9 10v10M15 10v10"/>'),
    content: tableBlock,
  },
  {
    id: 'pricing3',
    label: 'Three plans',
    category: 'Content',
    hint: 'Three tiers, one highlighted',
    keywords: 'pricing plans tiers subscription compare',
    media: icon('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16M15 4v16"/>'),
    content: pricing3Block,
  },
  {
    id: 'blog',
    label: 'Article list',
    category: 'Content',
    hint: 'Three posts with thumbnails',
    keywords: 'blog articles posts journal news cards',
    media: icon('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 8h4v4H7zM14 8h3M14 12h3M7 16h10"/>'),
    content: blogBlock,
  },
  {
    id: 'countdown',
    label: 'Countdown',
    category: 'Content',
    hint: 'A launch countdown',
    keywords: 'countdown launch timer coming soon release',
    media: icon('<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 1.5M9 2h6"/>'),
    content: countdownBlock,
  },
  {
    id: 'contact-cards',
    label: 'Contact details',
    category: 'Content',
    hint: 'Email, phone and address',
    keywords: 'contact details email phone address support',
    media: icon('<rect x="4" y="3" width="16" height="18" rx="2"/><circle cx="12" cy="10" r="2.5"/><path d="M8 17c.8-2 2.2-3 4-3s3.2 1 4 3"/>'),
    content: contactCardsBlock,
  },
  {
    id: 'hero-video',
    label: 'Video hero',
    category: 'Hero',
    hint: 'Headline over a video still',
    keywords: 'hero video film media intro launch',
    media: icon('<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m10 9 5 3-5 3z"/>'),
    content: heroVideoBlock,
  },
  {
    id: 'login',
    label: 'Sign-in card',
    category: 'Forms',
    hint: 'Email and password form',
    keywords: 'login sign in auth account form password',
    media: icon('<rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/><circle cx="12" cy="15" r="1.5"/>'),
    content: loginBlock,
  },
  {
    id: 'waitlist',
    label: 'Waitlist',
    category: 'Forms',
    hint: 'Collect early-access emails',
    keywords: 'waitlist early access launch email signup',
    media: icon('<path d="M4 6h16M4 12h10M4 18h7"/><circle cx="18" cy="16" r="3"/><path d="m16.5 16 1 1 2-2"/>'),
    content: waitlistBlock,
  },
  {
    id: 'product-feature',
    label: 'Featured product',
    category: 'Commerce',
    hint: 'One product, big and clear',
    keywords: 'product feature shop item price buy commerce',
    media: icon('<rect x="3" y="4" width="10" height="16" rx="2"/><path d="M17 8h4M17 12h4M17 16h2"/>'),
    content: productFeatureBlock,
  },
  {
    id: 'app-shell',
    label: 'App shell',
    category: 'App Structure',
    hint: 'Sidebar, header and content area',
    keywords: 'app shell dashboard sidebar layout admin',
    media: icon('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16M9 9h12"/>'),
    content: appShellBlock,
  },
  {
    id: 'app-topbar',
    label: 'App top bar',
    category: 'App Structure',
    hint: 'Brand, nav, search and avatar',
    keywords: 'app topbar header toolbar nav search avatar',
    media: icon('<rect x="3" y="5" width="18" height="6" rx="1.5"/><path d="M3 15h7M3 19h11"/>'),
    content: appTopbarBlock,
  },
  {
    id: 'app-page-header',
    label: 'Page header',
    category: 'App Structure',
    hint: 'Breadcrumb, title and actions',
    keywords: 'page header title breadcrumb actions heading',
    media: icon('<path d="M4 5h10M4 10h6"/><rect x="14" y="4" width="6" height="6" rx="1.5"/><path d="M4 16h16M4 20h10"/>'),
    content: appPageHeaderBlock,
  },
  {
    id: 'app-tabs',
    label: 'Tab bar',
    category: 'App Structure',
    hint: 'Switch between views',
    keywords: 'tabs tabbar segmented navigation views',
    media: icon('<path d="M4 7h6M12 7h8"/><path d="M4 7v12h16V7"/><path d="M4 12h16"/>'),
    content: appTabsBlock,
  },
  {
    id: 'app-bottom-nav',
    label: 'Bottom nav',
    category: 'App Structure',
    hint: 'Mobile tab bar for thumb reach',
    keywords: 'bottom navigation mobile tabbar app nav icons',
    media: icon('<rect x="3" y="14" width="18" height="6" rx="2"/><path d="M7 17h.01M12 17h.01M17 17h.01"/>'),
    content: appBottomNavBlock,
  },
  {
    id: 'app-form',
    label: 'Settings form',
    category: 'Product Features',
    hint: 'Labeled fields, toggle and save',
    keywords: 'form settings inputs fields toggle profile account',
    media: icon('<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/>'),
    content: appFormBlock,
  },
  {
    id: 'app-table',
    label: 'Data table',
    category: 'Product Features',
    hint: 'Rows, roles and status pills',
    keywords: 'table data grid rows list records members',
    media: icon('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M3 14h18M9 4v16"/>'),
    content: appTableBlock,
  },
  {
    id: 'app-search',
    label: 'Search and filters',
    category: 'Product Features',
    hint: 'Search field with filter chips',
    keywords: 'search filter chips results find query',
    media: icon('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>'),
    content: appSearchBlock,
  },
  {
    id: 'app-profile',
    label: 'Profile card',
    category: 'Product Features',
    hint: 'Avatar, stats and actions',
    keywords: 'profile user account avatar card stats people',
    media: icon('<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>'),
    content: appProfileBlock,
  },
  {
    id: 'app-empty',
    label: 'Empty state',
    category: 'Product Features',
    hint: 'Explain the gap, offer a next step',
    keywords: 'empty state placeholder nothing here zero cta',
    media: icon('<rect x="3" y="6" width="18" height="14" rx="2"/><path d="M3 11h18M8 6l2-3h4l2 3"/>'),
    content: appEmptyBlock,
  },
  {
    id: 'app-onboarding',
    label: 'Onboarding checklist',
    category: 'Product Features',
    hint: 'Progress with steps to finish',
    keywords: 'onboarding checklist setup progress steps getting started',
    media: icon('<path d="M4 6h4M4 12h4M4 18h4"/><path d="m11 6 1.5 1.5L15 5M11 12l1.5 1.5L15 11M11 18l1.5 1.5L15 17"/>'),
    content: appOnboardingBlock,
  },
  {
    id: 'app-kpis',
    label: 'KPI cards',
    category: 'Data & Metrics',
    hint: 'Headline numbers with deltas',
    keywords: 'kpi stats metrics numbers cards dashboard revenue',
    media: icon('<rect x="3" y="4" width="7" height="7" rx="1.5"/><rect x="14" y="4" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="6" rx="1.5"/><rect x="14" y="14" width="7" height="6" rx="1.5"/>'),
    content: appKpisBlock,
  },
  {
    id: 'app-bar-chart',
    label: 'Bar chart',
    category: 'Data & Metrics',
    hint: 'Compare values across days',
    keywords: 'bar chart graph analytics weekly report data',
    media: icon('<path d="M4 20V10M10 20V5M16 20v-7M22 20V8"/>'),
    content: appBarChartBlock,
  },
  {
    id: 'app-line-chart',
    label: 'Line chart',
    category: 'Data & Metrics',
    hint: 'Trend over time with a legend',
    keywords: 'line chart trend growth graph analytics time series',
    media: icon('<path d="M3 17l5-5 4 3 5-7 4 4"/><path d="M3 21h18"/>'),
    content: appLineChartBlock,
  },
  {
    id: 'app-activity',
    label: 'Activity feed',
    category: 'Data & Metrics',
    hint: 'What happened, and when',
    keywords: 'activity feed timeline events log recent updates',
    media: icon('<circle cx="6" cy="6" r="2"/><circle cx="6" cy="18" r="2"/><path d="M6 8v8M11 6h9M11 18h9"/>'),
    content: appActivityBlock,
  },
  {
    id: 'app-goals',
    label: 'Goal meters',
    category: 'Data & Metrics',
    hint: 'Progress bars toward targets',
    keywords: 'goals progress meter target bars percent kpi',
    media: icon('<path d="M4 7h12M4 12h16M4 17h8"/><circle cx="19" cy="7" r="1.5"/>'),
    content: appGoalsBlock,
  },
];

/** Palette order: the categories people reach for first. */
export const BLOCK_CATEGORIES = [
  'App Structure',
  'Product Features',
  'Data & Metrics',
  'Layout',
  'Navigation',
  'Hero',
  'Content',
  'Commerce',
  'Media',
  'Forms',
];

export const BLOCK_CATEGORY_META = {
  'App Structure': 'Shells, navigation and page frames',
  'Product Features': 'Forms, tables and account surfaces',
  'Data & Metrics': 'KPIs, charts and activity',
  Layout: 'Structure and spacing',
  Navigation: 'Headers, banners and footers',
  Hero: 'The first thing people see',
  Content: 'Sections that tell the story',
  Commerce: 'Products, menus and prices',
  Media: 'Images, galleries and video',
  Forms: 'Collect details and emails',
};
