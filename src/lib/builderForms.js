/**
 * Form and newsletter settings for builder projects.
 *
 * Settings live in `project_json.formSettings`, so they travel with the saved
 * canvas and the published site reads them when a visitor submits. A site-wide
 * default (in App settings) covers every form; a form can override the
 * recipient, the success message and whether the owner is emailed.
 */

export const DEFAULT_SUCCESS_MESSAGE = "Thanks — we'll be in touch.";
export const DEFAULT_SUBSCRIBED_MESSAGE = "You're on the list — thanks!";

export const EMPTY_FORM_SETTINGS = {
  recipientEmail: '',
  notifyByEmail: true,
  successMessage: '',
  forms: {},
};

export function normalizeFormSettings(value) {
  const source = value && typeof value === 'object' ? value : {};
  const forms = source.forms && typeof source.forms === 'object' ? source.forms : {};
  return {
    recipientEmail: String(source.recipientEmail || ''),
    notifyByEmail: source.notifyByEmail !== false,
    successMessage: String(source.successMessage || ''),
    forms: Object.fromEntries(
      Object.entries(forms).map(([id, entry]) => [
        id,
        {
          recipientEmail: String(entry?.recipientEmail || ''),
          notifyByEmail: entry?.notifyByEmail,
          successMessage: String(entry?.successMessage || ''),
          formType: entry?.formType === 'newsletter' ? 'newsletter' : entry?.formType === 'form' ? 'form' : '',
        },
      ])
    ),
  };
}

export function formSettingsFromProject(project) {
  return normalizeFormSettings(project?.project_json?.formSettings);
}

/** The values that apply to one form, with the site default filled in. */
export function formSettingsFor(settings, formId) {
  const normalized = normalizeFormSettings(settings);
  const perForm = (formId && normalized.forms[formId]) || {};
  const newsletter = perForm.formType === 'newsletter';
  return {
    recipientEmail: perForm.recipientEmail || normalized.recipientEmail,
    notifyByEmail: perForm.notifyByEmail ?? normalized.notifyByEmail,
    successMessage:
      perForm.successMessage || normalized.successMessage || (newsletter ? DEFAULT_SUBSCRIBED_MESSAGE : DEFAULT_SUCCESS_MESSAGE),
    formType: perForm.formType || '',
  };
}

/** Saves one form's overrides; an empty value falls back to the site default. */
export function withFormSettings(settings, formId, patch) {
  const normalized = normalizeFormSettings(settings);
  if (!formId) return normalized;
  const current = normalized.forms[formId] || {};
  return {
    ...normalized,
    forms: {
      ...normalized.forms,
      [formId]: { ...current, ...patch },
    },
  };
}

export function withSiteFormSettings(settings, patch) {
  const normalized = normalizeFormSettings(settings);
  return { ...normalized, ...patch };
}

/** "email: ava@acme.co" rows for a submission, in the order they were sent. */
export function submissionFields(submission) {
  const fields = submission?.fields && typeof submission.fields === 'object' ? submission.fields : {};
  return Object.entries(fields).map(([label, value]) => ({ label, value: String(value) }));
}

/** The one line that identifies a submission in a list. */
export function submissionHeadline(submission) {
  if (submission?.email) return submission.email;
  const first = submissionFields(submission)[0];
  return first ? first.value : 'No details';
}

export function notificationState(submission) {
  if (submission?.notified_at) return { tone: 'sent', label: 'Emailed' };
  if (submission?.notification_error) return { tone: 'failed', label: submission.notification_error };
  return { tone: 'stored', label: 'Stored' };
}

export function submissionDate(value) {
  const date = value ? new Date(value) : null;
  if (!date || Number.isNaN(date.getTime())) return '';
  return date.toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
}
