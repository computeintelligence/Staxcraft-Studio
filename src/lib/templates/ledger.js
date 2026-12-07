import { baseCss, DISPLAY, avatar } from './shared';

const BG = '#F5F7FC';
const INK = '#0F1222';
const BLUE = '#2F5BFF';
const MINT = '#0FA968';
const MUTED = '#5E6478';
const LINE = '#E2E7F2';
const CARD = '#FFFFFF';

const invoices = [
  { client: 'Northwind', amount: 'R48,200', status: 'Paid', tone: MINT },
  { client: 'Forma Studio', amount: 'R12,750', status: 'Due in 3d', tone: '#B7791F' },
  { client: 'Kite Labs', amount: 'R96,400', status: 'Paid', tone: MINT },
]
  .map(
    (invoice) => `
    <div style="display:flex;align-items:center;gap:10px;padding:9px 0;border-top:1px solid ${LINE}">
      <span style="display:grid;place-items:center;width:26px;height:26px;border-radius:8px;background:#EEF2FF;color:${BLUE};font-size:10px;font-weight:800">${invoice.client.charAt(0)}</span>
      <span style="flex:1 1 auto;min-width:0;font-size:11px;font-weight:600;color:${INK}">${invoice.client}</span>
      <span style="font-size:11px;font-weight:700;color:${INK}">${invoice.amount}</span>
      <span style="padding:3px 7px;border-radius:999px;background:${invoice.tone}14;color:${invoice.tone};font-size:8px;font-weight:800;letter-spacing:0.04em">${invoice.status}</span>
    </div>`
  )
  .join('');

const tiers = [
  { name: 'Solo', price: 'R0', note: 'for freelancers', features: '✓ 5 invoices a month<br/>✓ Card &amp; EFT payments<br/>✓ Automatic reminders', cta: 'Start free', highlight: false },
  { name: 'Studio', price: 'R249', note: 'per month', features: '✓ Unlimited invoices<br/>✓ Recurring billing<br/>✓ Multi-currency<br/>✓ Late-fee automation', cta: 'Start 14-day trial', highlight: true },
  { name: 'Scale', price: 'R790', note: 'per month', features: '✓ Everything in Studio<br/>✓ Approval workflows<br/>✓ API &amp; webhooks<br/>✓ Priority support', cta: 'Talk to sales', highlight: false },
]
  .map(
    (tier) => `
    <article style="flex:1 1 160px;min-width:0;padding:18px;border-radius:16px;border:1px solid ${
      tier.highlight ? 'rgba(47,91,255,0.5)' : LINE
    };background:${tier.highlight ? 'linear-gradient(180deg,#F3F6FF,#FFFFFF)' : CARD};box-shadow:${
      tier.highlight ? '0 24px 50px -34px rgba(47,91,255,0.55)' : 'none'
    }">
      <div style="display:flex;align-items:center;justify-content:space-between">
        <p style="margin:0;font-size:10px;font-weight:800;letter-spacing:0.1em;text-transform:uppercase;color:${MUTED}">${tier.name}</p>
        ${tier.highlight ? `<span style="padding:3px 7px;border-radius:999px;background:${BLUE};color:#fff;font-size:7.5px;font-weight:800;letter-spacing:0.06em;text-transform:uppercase">Popular</span>` : ''}
      </div>
      <p style="margin:9px 0 0;font-family:${DISPLAY};font-size:clamp(21px,6vw,26px);color:${INK}">${tier.price}</p>
      <p style="margin:2px 0 0;font-size:10px;color:${MUTED}">${tier.note}</p>
      <p style="margin:12px 0 0;font-size:11px;line-height:1.9;color:${MUTED}">${tier.features}</p>
      <a href="#" style="display:block;margin-top:14px;padding:10px;border-radius:9px;background:${
        tier.highlight ? BLUE : '#fff'
      };border:1px solid ${tier.highlight ? BLUE : LINE};color:${tier.highlight ? '#fff' : INK};font-size:10.5px;font-weight:800;text-align:center;text-decoration:none">${tier.cta}</a>
    </article>`
  )
  .join('');

const ledger = {
  id: 'ledger',
  name: 'Ledger',
  tagline: 'Invoicing for studios',
  category: 'SaaS',
  accent: BLUE,
  accentSoft: '#E8EDFF',
  preview: 'linear-gradient(135deg,#0F1222 0%,#20347F 55%,#2F5BFF 130%)',
  html: `
<header style="display:flex;align-items:center;justify-content:space-between;gap:12px;padding:15px 20px;background:rgba(245,247,252,0.94);border-bottom:1px solid ${LINE}">
  <div style="display:flex;align-items:center;gap:8px">
    <span style="display:grid;place-items:center;width:28px;height:28px;border-radius:9px;background:${BLUE};color:#fff;font-size:14px;font-weight:800">L</span>
    <strong style="font-family:${DISPLAY};font-size:16px;letter-spacing:-0.02em;color:${INK}">Ledger</strong>
  </div>
  <nav style="display:inline-flex;gap:15px;font-size:11px;font-weight:600;color:${MUTED}">
    <a href="#product" style="color:inherit;text-decoration:none">Product</a>
    <a href="#pricing" style="color:inherit;text-decoration:none">Pricing</a>
    <a href="#security" style="color:inherit;text-decoration:none">Security</a>
  </nav>
  <div style="display:inline-flex;align-items:center;gap:10px">
    <a href="#" style="font-size:10.5px;font-weight:700;color:${INK};text-decoration:none">Sign in</a>
    <a href="#" style="padding:9px 16px;border-radius:9px;background:${INK};color:#fff;font-size:10.5px;font-weight:800;text-decoration:none;white-space:nowrap">Start free</a>
  </div>
</header>

<section style="padding:clamp(30px,8vw,46px) 20px 0;background:${BG};background-image:radial-gradient(70% 55% at 50% 0%,rgba(47,91,255,0.12),transparent 65%);text-align:center">
  <span style="display:inline-flex;align-items:center;gap:6px;padding:5px 11px;border-radius:999px;border:1px solid #D5DDF5;background:#fff;font-size:8.5px;font-weight:800;letter-spacing:0.12em;text-transform:uppercase;color:${BLUE}">Invoicing, rebuilt for small teams</span>
  <h1 style="margin:16px auto 0;max-width:520px;font-family:${DISPLAY};font-size:clamp(28px,8vw,40px);line-height:1.03;letter-spacing:-0.045em;color:${INK}">Get paid before<br/>you have to chase.</h1>
  <p style="margin:14px auto 0;max-width:360px;font-size:13px;line-height:1.7;color:${MUTED}">Invoices, reminders and reconciliation in one calm workspace. Your clients pay in two taps; you stop writing follow-ups.</p>
  <div style="display:flex;flex-wrap:wrap;gap:9px;justify-content:center;margin-top:22px">
    <a href="#" style="padding:13px 24px;border-radius:11px;background:${BLUE};color:#fff;font-size:12px;font-weight:800;text-decoration:none;box-shadow:0 18px 36px -20px rgba(47,91,255,0.8)">Start free — no card</a>
    <a href="#" style="padding:13px 24px;border-radius:11px;border:1px solid #D5DDF5;background:#fff;color:${INK};font-size:12px;font-weight:700;text-decoration:none">Watch a 2-min demo</a>
  </div>

  <div style="margin:30px auto 0;max-width:480px;border-radius:18px;border:1px solid ${LINE};background:${CARD};box-shadow:0 40px 80px -50px rgba(15,18,34,0.45);text-align:left;overflow:hidden">
    <div style="display:flex;align-items:center;justify-content:space-between;padding:12px 14px;border-bottom:1px solid ${LINE}">
      <div style="display:flex;align-items:center;gap:6px">
        <span style="width:6px;height:6px;border-radius:999px;background:#FF6B6B"></span>
        <span style="width:6px;height:6px;border-radius:999px;background:#FFD166"></span>
        <span style="width:6px;height:6px;border-radius:999px;background:#4ADE80"></span>
      </div>
      <span style="font-size:8.5px;font-weight:800;letter-spacing:0.1em;text-transform:uppercase;color:#9AA1B5">Overview · November</span>
    </div>
    <div style="padding:14px">
      <div style="display:flex;flex-wrap:wrap;gap:8px">
        <div style="flex:1 1 100px;padding:11px;border-radius:11px;background:#F7F9FF;border:1px solid ${LINE}">
          <p style="margin:0;font-size:8.5px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:#9AA1B5">Collected</p>
          <p style="margin:5px 0 0;font-family:${DISPLAY};font-size:19px;color:${INK}">R214k</p>
          <p style="margin:2px 0 0;font-size:9px;font-weight:700;color:${MINT}">▲ 12.4% vs Oct</p>
        </div>
        <div style="flex:1 1 100px;padding:11px;border-radius:11px;background:#F7F9FF;border:1px solid ${LINE}">
          <p style="margin:0;font-size:8.5px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:#9AA1B5">Outstanding</p>
          <p style="margin:5px 0 0;font-family:${DISPLAY};font-size:19px;color:${INK}">R31k</p>
          <p style="margin:2px 0 0;font-size:9px;color:${MUTED}">3 invoices</p>
        </div>
        <div style="flex:1 1 100px;padding:11px;border-radius:11px;background:#F7F9FF;border:1px solid ${LINE}">
          <p style="margin:0;font-size:8.5px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:#9AA1B5">Avg. pay time</p>
          <p style="margin:5px 0 0;font-family:${DISPLAY};font-size:19px;color:${INK}">4.2d</p>
          <p style="margin:2px 0 0;font-size:9px;font-weight:700;color:${MINT}">▼ 2.1 days</p>
        </div>
      </div>
      <div style="margin-top:10px;padding:11px 12px;border-radius:11px;border:1px solid ${LINE}">
        <div style="display:flex;align-items:center;justify-content:space-between;padding-bottom:8px">
          <span style="font-size:10px;font-weight:700;color:${INK}">Recent invoices</span>
          <span style="font-size:9px;font-weight:700;color:${BLUE}">New invoice</span>
        </div>
        ${invoices}
      </div>
    </div>
  </div>
</section>

<section style="padding:24px 20px 8px;background:${BG};text-align:center">
  <p style="margin:0 0 10px;font-size:8.5px;font-weight:800;letter-spacing:0.18em;text-transform:uppercase;color:#9AA1B5">Trusted by 8,400 studios</p>
  <div style="display:flex;flex-wrap:wrap;gap:18px;align-items:center;justify-content:center;font-family:${DISPLAY};font-size:13px;font-weight:700;color:#B4BACB">
    <span>Northwind</span><span>Forma</span><span>Kite</span><span>Halcyon</span><span>Lumen</span>
  </div>
</section>

<section id="product" style="padding:clamp(22px,7vw,32px) 20px;background:${BG}">
  <p style="margin:0;font-size:9px;font-weight:800;letter-spacing:0.16em;text-transform:uppercase;color:${BLUE}">The workspace</p>
  <h2 style="margin:10px 0 0;font-family:${DISPLAY};font-size:clamp(20px,6vw,25px);line-height:1.12;letter-spacing:-0.035em;color:${INK}">Three jobs, done properly.</h2>
  <p style="margin:9px 0 18px;font-size:12px;line-height:1.65;color:${MUTED}">No accounting jargon, no fifty-tab setup. Just the parts of getting paid that actually matter.</p>
  <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px">
    <article style="padding:16px;border-radius:16px;border:1px solid ${LINE};background:${CARD}">
      <span style="display:grid;place-items:center;width:32px;height:32px;border-radius:10px;background:#EEF2FF;color:${BLUE};font-size:14px">✎</span>
      <h3 style="margin:12px 0 0;font-size:13px;color:${INK}">Invoice in 30 seconds</h3>
      <p style="margin:5px 0 0;font-size:11px;line-height:1.6;color:${MUTED}">Pick a client, add line items, send. Saved templates keep the rest out of your way.</p>
    </article>
    <article style="padding:16px;border-radius:16px;border:1px solid ${LINE};background:${CARD}">
      <span style="display:grid;place-items:center;width:32px;height:32px;border-radius:10px;background:#EAFBF2;color:${MINT};font-size:14px">↻</span>
      <h3 style="margin:12px 0 0;font-size:13px;color:${INK}">Reminders that land</h3>
      <p style="margin:5px 0 0;font-size:11px;line-height:1.6;color:${MUTED}">Polite nudges scheduled around your client’s timezone, pausing the moment they pay.</p>
    </article>
    <article style="padding:16px;border-radius:16px;border:1px solid ${LINE};background:${CARD}">
      <span style="display:grid;place-items:center;width:32px;height:32px;border-radius:10px;background:#FFF6E8;color:#B7791F;font-size:14px">⇄</span>
      <h3 style="margin:12px 0 0;font-size:13px;color:${INK}">Reconciled by default</h3>
      <p style="margin:5px 0 0;font-size:11px;line-height:1.6;color:${MUTED}">Bank feeds match payments to invoices, so month-end takes minutes instead of an evening.</p>
    </article>
  </div>
</section>

<section id="security" style="display:flex;flex-wrap:wrap;gap:12px;padding:20px;background:${INK};color:#fff">
  <div style="flex:1 1 130px"><p style="margin:0;font-size:9px;font-weight:800;letter-spacing:0.1em;text-transform:uppercase;color:#9DB0FF">Bank-grade</p><p style="margin:5px 0 0;font-size:10.5px;line-height:1.55;color:rgba(255,255,255,0.65)">PCI-DSS payments, encrypted at rest.</p></div>
  <div style="flex:1 1 130px"><p style="margin:0;font-size:9px;font-weight:800;letter-spacing:0.1em;text-transform:uppercase;color:#9DB0FF">POPIA ready</p><p style="margin:5px 0 0;font-size:10.5px;line-height:1.55;color:rgba(255,255,255,0.65)">Data residency and audit logs included.</p></div>
  <div style="flex:1 1 130px"><p style="margin:0;font-size:9px;font-weight:800;letter-spacing:0.1em;text-transform:uppercase;color:#9DB0FF">Always exportable</p><p style="margin:5px 0 0;font-size:10.5px;line-height:1.55;color:rgba(255,255,255,0.65)">Your ledger leaves with you, any time.</p></div>
</section>

<section style="padding:clamp(24px,7vw,34px) 20px;background:${BG}">
  <div style="display:flex;flex-wrap:wrap;gap:14px;align-items:center;padding:18px;border-radius:18px;border:1px solid ${LINE};background:${CARD}">
    <div style="display:flex;gap:2px;color:#F0A500;font-size:12px">★★★★★</div>
    <p style="flex:1 1 240px;margin:0;font-size:12.5px;line-height:1.7;color:${INK}">“We moved from spreadsheets and a shared inbox. Late payments dropped by 70% in the first quarter — I stopped dreading the first of the month.”</p>
  </div>
  <div style="display:flex;align-items:center;gap:9px;margin-top:12px">
    ${avatar('photo-1494790108377-be9c29b29330', 'Lerato Mokoena', 34)}
    <span><span style="display:block;font-size:11px;font-weight:700;color:${INK}">Lerato Mokoena</span><span style="display:block;font-size:9.5px;color:${MUTED}">Founder, Forma Studio</span></span>
  </div>
</section>

<section id="pricing" style="padding:6px 20px 30px;background:${BG}">
  <h2 style="margin:0;font-family:${DISPLAY};font-size:clamp(20px,6vw,24px);letter-spacing:-0.03em;color:${INK};text-align:center">Priced for the work you do</h2>
  <p style="margin:7px 0 18px;font-size:12px;text-align:center;color:${MUTED}">Start free. Upgrade when the invoices outgrow the plan.</p>
  <div style="display:flex;flex-wrap:wrap;gap:10px">${tiers}</div>
</section>

<section style="margin:0 20px 26px;padding:clamp(22px,7vw,32px) 22px;border-radius:20px;background:linear-gradient(120deg,${BLUE},#17307F);text-align:center;color:#fff">
  <h2 style="margin:0;font-family:${DISPLAY};font-size:clamp(20px,6vw,25px);letter-spacing:-0.035em">Send your next invoice in Ledger.</h2>
  <p style="margin:9px auto 0;max-width:300px;font-size:12px;line-height:1.6;color:rgba(255,255,255,0.8)">Free for five invoices a month. No card, no trial countdown.</p>
  <a href="#" style="display:inline-block;margin-top:18px;padding:12px 24px;border-radius:11px;background:#fff;color:${BLUE};font-size:12px;font-weight:800;text-decoration:none">Create your account</a>
</section>

<footer style="padding:20px;border-top:1px solid ${LINE};text-align:center;background:${BG}">
  <strong style="font-family:${DISPLAY};font-size:12px;color:${INK}">Ledger</strong>
  <p style="margin:6px 0 0;font-size:9.5px;color:#9AA1B5">© 2026 Ledger Software · hello@ledger.africa · POPIA compliant</p>
</footer>`,
  css: baseCss(BG),
};

export default ledger;
