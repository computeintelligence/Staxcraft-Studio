import { serve } from '../_shared/serve.ts';
import { serviceSupabase } from '../_shared/supabaseShim.ts';

/**
 * Public endpoint behind every form on a published builder site.
 *
 * The published page runs in a sandboxed iframe, so it reports a submission to
 * its viewer with `postMessage`; the viewer calls this function. A submission is
 * always stored first, then the site owner is emailed through Resend. A failed
 * email never loses the submission — it is kept with `notification_error` set
 * and the visitor still sees the success message.
 *
 * `verify_jwt = false`: visitors are anonymous.
 */

const MAX_FIELDS = 40;
const MAX_KEY = 60;
const MAX_VALUE = 5000;
const RATE_WINDOW_MINUTES = 15;
const RATE_LIMIT = 10;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const TYPES = new Set(['form', 'newsletter']);

const FALLBACK_SUCCESS = 'Thanks — your message has been sent.';
const FALLBACK_SUBSCRIBED = "You're already on the list — thanks!";

function text(value: unknown, limit: number) {
  return String(value ?? '').trim().slice(0, limit);
}

function badRequest(error: string) {
  return Response.json({ error }, { status: 400 });
}

/** Only plain, non-empty field values are stored. */
function cleanFields(raw: unknown) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const fields: Record<string, string> = {};
  let count = 0;
  for (const [rawKey, rawValue] of Object.entries(raw as Record<string, unknown>)) {
    if (count >= MAX_FIELDS) break;
    const key = text(rawKey, MAX_KEY);
    if (!key || key.startsWith('_')) continue;
    const value = text(rawValue, MAX_VALUE);
    if (!value) continue;
    fields[key] = value;
    count += 1;
  }
  return fields;
}

function senderIp(req: Request) {
  const forwarded = String(req.headers.get('x-forwarded-for') || '').split(',')[0].trim();
  return forwarded || String(req.headers.get('x-real-ip') || 'unknown');
}

async function hashIp(ip: string) {
  const bytes = new TextEncoder().encode(`builder-form:${ip}`);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest))
    .map((byte) => byte.toString(16).padStart(2, '0'))
    .join('');
}

function escapeHtml(value: string) {
  return value.replace(/[&<>"]/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[character] || character);
}

function notificationBody({
  appName,
  formName,
  formType,
  pagePath,
  fields,
}: {
  appName: string;
  formName: string;
  formType: string;
  pagePath: string;
  fields: Record<string, string>;
}) {
  const rows = Object.entries(fields)
    .map(
      ([key, value]) =>
        `<tr><td style="padding:6px 12px 6px 0;color:#5b5b6b;vertical-align:top">${escapeHtml(key)}</td>` +
        `<td style="padding:6px 0;color:#101020"><strong>${escapeHtml(value).replace(/\n/g, '<br />')}</strong></td></tr>`
    )
    .join('');
  const intro =
    formType === 'newsletter'
      ? 'A new newsletter signup just came in.'
      : 'A new form submission just came in.';
  return `<!doctype html><html><body style="margin:0;padding:20px;background:#f6f6fb;font-family:Inter,system-ui,sans-serif">
<div style="max-width:560px;margin:0 auto;padding:24px;border-radius:16px;background:#ffffff">
  <p style="margin:0;font-size:11px;font-weight:800;letter-spacing:0.14em;text-transform:uppercase;color:#6f5ce0">${escapeHtml(appName)}</p>
  <h1 style="margin:8px 0 4px;font-size:19px;color:#101020">${escapeHtml(formName || 'New submission')}</h1>
  <p style="margin:0 0 16px;font-size:13px;color:#5b5b6b">${intro}</p>
  <table style="border-collapse:collapse;font-size:13px">${rows}</table>
  <p style="margin:18px 0 0;font-size:11px;color:#8a8a99">Page: ${escapeHtml(pagePath || '/')} · ${new Date().toUTCString()}</p>
</div></body></html>`;
}

/** Sends the owner notification. Returns an error message, or '' on success. */
async function notifyOwner({
  to,
  replyTo,
  subject,
  html,
  plain,
}: {
  to: string;
  replyTo: string;
  subject: string;
  html: string;
  plain: string;
}) {
  const apiKey = Deno.env.get('RESEND_API_KEY') || '';
  if (!apiKey) return 'Email delivery is not configured yet.';
  const from = Deno.env.get('FORMS_FROM_EMAIL') || 'notifications@resend.dev';

  const payload: Record<string, unknown> = {
    from,
    to: [to],
    subject,
    html,
    text: plain,
  };
  if (replyTo && EMAIL_RE.test(replyTo)) payload.reply_to = replyTo;

  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (response.ok) return '';
  const body = await response.text().catch(() => '');
  return `Resend responded ${response.status}: ${body.slice(0, 300)}`;
}

async function handler(req: Request) {
  if (req.method !== 'POST') return Response.json({ error: 'Use POST.' }, { status: 405 });

  const body = await req.json().catch(() => ({}));
  const projectId = text(body.project_id, 64);
  if (!projectId) return badRequest('A project is required.');

  const supabase = serviceSupabase();
  const { data: project, error: projectError } = await supabase
    .from('builder_projects')
    .select('id, slug, app_name, published_url, project_json')
    .eq('id', projectId)
    .maybeSingle();
  if (projectError) throw projectError;
  if (!project) return Response.json({ error: 'That site could not be found.' }, { status: 404 });
  if (!project.published_url) return Response.json({ error: 'This site is not published yet.' }, { status: 404 });

  const fields = cleanFields(body.fields);
  if (!Object.keys(fields).length) return badRequest('Fill in the form before sending it.');

  // A filled honeypot is a bot: answer like a success and store nothing.
  const honeypot = text(body.honeypot, 200);
  if (honeypot) return Response.json({ ok: true, message: FALLBACK_SUCCESS });

  const emailField = Object.keys(fields).find((key) => /e-?mail/i.test(key));
  const emailValue = emailField ? fields[emailField] : Object.values(fields).find((value) => EMAIL_RE.test(value)) || '';
  if (emailField && !EMAIL_RE.test(fields[emailField])) {
    return badRequest('That email address does not look right.');
  }
  const email = EMAIL_RE.test(emailValue) ? emailValue.toLowerCase() : null;

  const settings = (project.project_json && project.project_json.formSettings) || {};
  const formId = text(body.form_id, 60) || 'form';
  const formName = text(body.form_name, 120);
  const perForm = (settings.forms && settings.forms[formId]) || {};
  const requestedType = text(body.form_type, 20);
  const formType = TYPES.has(requestedType)
    ? requestedType
    : Object.keys(fields).length === 1 && email
      ? 'newsletter'
      : 'form';

  const recipient = text(perForm.recipientEmail || settings.recipientEmail, 200);
  const notify = perForm.notifyByEmail ?? settings.notifyByEmail ?? true;
  const successMessage = text(
    perForm.successMessage || settings.successMessage || (formType === 'newsletter' ? "You're on the list — thanks!" : FALLBACK_SUCCESS),
    300
  );

  // Abuse control: a burst from one address is rejected, not stored.
  const ipHash = await hashIp(senderIp(req));
  const since = new Date(Date.now() - RATE_WINDOW_MINUTES * 60 * 1000).toISOString();
  const { count } = await supabase
    .from('builder_form_submissions')
    .select('id', { count: 'exact', head: true })
    .eq('project_id', project.id)
    .eq('ip_hash', ipHash)
    .gte('created_date', since);
  if ((count ?? 0) >= RATE_LIMIT) {
    return Response.json({ error: 'Too many messages from this connection. Try again in a few minutes.' }, { status: 429 });
  }

  const row = {
    project_id: project.id,
    project_slug: project.slug || '',
    page_path: text(body.page_path, 200),
    form_id: formId,
    form_name: formName,
    form_type: formType,
    fields,
    email,
    status: 'new',
    ip_hash: ipHash,
  };

  const { data: stored, error: insertError } = await supabase
    .from('builder_form_submissions')
    .insert(row)
    .select('id')
    .single();

  if (insertError) {
    // The newsletter index rejects a second signup from the same address.
    if (String(insertError.code || '') === '23505') {
      return Response.json({
        ok: true,
        already_subscribed: true,
        message: text(perForm.alreadySubscribedMessage || settings.alreadySubscribedMessage || FALLBACK_SUBSCRIBED, 300),
      });
    }
    throw insertError;
  }

  if (recipient && notify && EMAIL_RE.test(recipient)) {
    const subject = `${project.app_name || 'Your site'}: ${formType === 'newsletter' ? 'new subscriber' : formName || 'new submission'}`;
    const plain = Object.entries(fields)
      .map(([key, value]) => `${key}: ${value}`)
      .join('\n');
    let notificationError = '';
    try {
      notificationError = await notifyOwner({
        to: recipient,
        replyTo: email || '',
        subject,
        html: notificationBody({
          appName: project.app_name || 'Your site',
          formName,
          formType,
          pagePath: row.page_path,
          fields,
        }),
        plain,
      });
    } catch (error) {
      notificationError = (error as Error)?.message || 'The notification could not be sent.';
    }
    await supabase
      .from('builder_form_submissions')
      .update(
        notificationError
          ? { notification_error: notificationError.slice(0, 400) }
          : { notified_at: new Date().toISOString(), notification_error: null }
      )
      .eq('id', stored.id);
  }

  return Response.json({ ok: true, message: successMessage });
}

serve(handler);
