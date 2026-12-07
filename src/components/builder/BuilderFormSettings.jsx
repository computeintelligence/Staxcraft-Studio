import { Mail, MessageSquare, Send } from 'lucide-react';
import { cn } from '@/lib/utils';
import { formSettingsFor, withFormSettings } from '@/lib/builderForms';

/**
 * Where a form's answers go. The site-wide default is set in App settings; a
 * form selected on the canvas can override it here. Values are stored in
 * `project_json.formSettings` and read by the published site when a visitor
 * submits.
 */

function Field({ label, hint, children }) {
  return (
    <label className="block">
      <span className="text-[9.5px] font-bold uppercase tracking-[0.1em] text-ink-3">{label}</span>
      {children}
      {hint ? <span className="mt-1 block text-[9.5px] leading-relaxed text-ink-3">{hint}</span> : null}
    </label>
  );
}

export default function BuilderFormSettings({ settings, formId, formName, onChange }) {
  if (!formId) return null;
  const values = formSettingsFor(settings, formId);
  const patch = (next) => onChange(withFormSettings(settings, formId, next));

  return (
    <section className="mx-2 mt-2 rounded-xl border border-line bg-glass p-2.5">
      <div className="flex items-center gap-1.5">
        <Send className="h-3 w-3 text-primary" />
        <h3 className="text-[11px] font-semibold text-ink">Form answers</h3>
        <span className="ml-auto max-w-[110px] truncate rounded-full bg-primary/10 px-1.5 py-0.5 font-mono text-[8.5px] text-primary">
          {formName || formId}
        </span>
      </div>
      <p className="mt-1 text-[9.5px] leading-relaxed text-ink-3">
        Every submission is saved in <strong className="font-semibold text-ink-2">Responses</strong>. Add an email to be
        notified each time.
      </p>

      <div className="mt-2 space-y-2">
        <Field label="Notification email" hint="Leave blank to use the site default.">
          <div className="mt-1 flex items-center rounded-lg border border-line bg-glass-2 pl-2">
            <Mail className="h-3 w-3 shrink-0 text-ink-3" />
            <input
              type="email"
              value={values.recipientEmail}
              onChange={(event) => patch({ recipientEmail: event.target.value })}
              placeholder="you@example.com"
              aria-label="Notification email"
              className="min-w-0 flex-1 bg-transparent px-1.5 py-1.5 text-[11.5px] text-ink outline-none"
            />
          </div>
        </Field>

        <Field label="Kind">
          <select
            value={values.formType || 'auto'}
            onChange={(event) =>
              patch({ formType: event.target.value === 'auto' ? '' : event.target.value })
            }
            aria-label="Form kind"
            className="mt-1 w-full rounded-lg border border-line bg-glass-2 px-2 py-1.5 text-[11.5px] text-ink outline-none focus:border-primary/50"
          >
            <option value="auto">Detect automatically</option>
            <option value="form">Message</option>
            <option value="newsletter">Newsletter signup</option>
          </select>
        </Field>

        <Field label="Success message">
          <div className="mt-1 flex items-center rounded-lg border border-line bg-glass-2 pl-2">
            <MessageSquare className="h-3 w-3 shrink-0 text-ink-3" />
            <input
              value={values.successMessage}
              onChange={(event) => patch({ successMessage: event.target.value })}
              placeholder="Thanks — we'll be in touch."
              aria-label="Success message"
              className="min-w-0 flex-1 bg-transparent px-1.5 py-1.5 text-[11.5px] text-ink outline-none"
            />
          </div>
        </Field>

        <button
          type="button"
          onClick={() => patch({ notifyByEmail: !values.notifyByEmail })}
          aria-pressed={values.notifyByEmail}
          className="flex w-full items-center justify-between gap-2 rounded-lg border border-line bg-glass-2 px-2 py-1.5 text-left"
        >
          <span className="text-[10.5px] font-semibold text-ink-2">Email me each submission</span>
          <span
            className={cn(
              'relative h-[16px] w-[28px] shrink-0 rounded-full transition',
              values.notifyByEmail ? 'bg-primary' : 'bg-line'
            )}
          >
            <span
              className={cn(
                'absolute top-[2px] h-3 w-3 rounded-full bg-white transition',
                values.notifyByEmail ? 'left-[14px]' : 'left-[2px]'
              )}
            />
          </span>
        </button>
      </div>
    </section>
  );
}
