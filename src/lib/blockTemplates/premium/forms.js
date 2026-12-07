import { section, heading, btn } from '../themes';
import { make, lab } from './systems';

const field = (s, placeholder, type = 'text') =>
  `<input type="${type}" placeholder="${placeholder}" style="width:100%;padding:11px 13px;border:1px solid ${s.line};border-radius:${s.pill};font-size:12.5px;color:${s.ink};background:${s.surface}" />`;

const textarea = (s, placeholder) =>
  `<textarea rows="3" placeholder="${placeholder}" style="width:100%;padding:11px 13px;border:1px solid ${s.line};border-radius:${s.pill};font-size:12.5px;color:${s.ink};background:${s.surface};resize:vertical"></textarea>`;

/** Form blocks: an enquiry form and a newsletter signup. */
export default {
  form: make('form', 'enquiry form', (s) =>
    section(
      s,
      `<div style="max-width:420px;${s.align === 'center' ? 'margin:0 auto;text-align:center' : ''}">
        ${lab(s, 'Contact')}
        ${heading(s, 'Tell us what you need', '22px', 'margin-top:10px')}
        <div style="display:grid;gap:8px;margin-top:14px;text-align:left">
          ${field(s, 'Your name')}${field(s, 'you@example.com', 'email')}${textarea(s, 'A short message')}
        </div>
        <div style="margin-top:12px">${btn(s, 'Send message', { block: true })}</div>
        <p style="margin:10px 0 0;font-size:10.5px;color:${s.muted}">We reply within one working day.</p>
      </div>`,
      { pad: '30px 22px', bg: s.surface }
    )
  ),

  newsletter: make('newsletter', 'signup', (s) =>
    section(
      s,
      `<div style="max-width:440px;${s.align === 'center' ? 'margin:0 auto;text-align:center' : ''}">
        ${lab(s, 'Letters, twice a month')}
        ${heading(s, 'Notes from the studio', '22px', 'margin-top:10px')}
        <div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:14px;justify-content:${
          s.align === 'center' ? 'center' : 'flex-start'
        }">
          <input type="email" placeholder="you@example.com" style="flex:1 1 180px;padding:11px 13px;border:1px solid ${s.line};border-radius:${s.pill};font-size:12.5px;color:${s.ink};background:${s.surface}" />
          ${btn(s, 'Subscribe')}
        </div>
        <p style="margin:10px 0 0;font-size:10.5px;color:${s.muted}">No noise. Unsubscribe in one click.</p>
      </div>`,
      { pad: '30px 22px', bg: s.grad }
    )
  ),
};
