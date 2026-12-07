import { Check, Mail, MessageSquare, MousePointerClick } from 'lucide-react';
import { cn } from '@/lib/utils';

/**
 * Points a button at a form. Any button, link or block on the page can send the
 * newsletter signup or the contact form: the choice is stored as
 * `data-form-submit="<form id>"` on the element, and the published site turns a
 * click on it into a submission of that form.
 *
 * The choices are clickable cards rather than a dropdown, so the action is
 * visible and one tap away.
 */

const ACTIONS = {
  newsletter: {
    label: 'Newsletter signup',
    hint: 'Adds the address to your subscriber list.',
    icon: Mail,
  },
  form: {
    label: 'Contact form',
    hint: 'Sends the message to your inbox.',
    icon: MessageSquare,
  },
};

function ActionRow({ active, icon: Icon, label, hint, onSelect }) {
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={active}
      className={cn(
        'flex w-full items-center gap-2 rounded-lg border px-2 py-1.5 text-left transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-px active:translate-y-0 active:scale-[0.99]',
        active
          ? 'border-primary/40 bg-primary/[0.08] text-ink'
          : 'border-line bg-glass-2 text-ink-2 hover:border-primary/30 hover:text-ink'
      )}
    >
      <Icon className={cn('h-3.5 w-3.5 shrink-0', active ? 'text-primary' : 'text-ink-3')} />
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[10.5px] font-semibold">{label}</span>
        {hint ? <span className="block truncate text-[9px] text-ink-3">{hint}</span> : null}
      </span>
      {active ? <Check className="h-3 w-3 shrink-0 text-primary" strokeWidth={2.6} /> : null}
    </button>
  );
}

export default function BuilderFormButton({ forms = [], value, onChange, onAdd }) {
  // With two forms of the same kind the row names the form; one is self-evident.
  const counts = forms.reduce((total, form) => {
    total[form.type] = (total[form.type] || 0) + 1;
    return total;
  }, {});
  const hasType = (type) => forms.some((form) => form.type === type);

  return (
    <section className="mx-2 mt-2 rounded-xl border border-line bg-glass p-2.5">
      <div className="flex items-center gap-1.5">
        <MousePointerClick className="h-3 w-3 text-primary" />
        <h3 className="text-[11px] font-semibold text-ink">Button action</h3>
      </div>
      <p className="mt-1 text-[9.5px] leading-relaxed text-ink-3">
        Choose what a visitor sends when they tap this button — inside the form or anywhere else on the page.
      </p>

      <div className="mt-2 space-y-1">
        <ActionRow
          active={!value}
          icon={MousePointerClick}
          label="No action"
          hint="The button does nothing."
          onSelect={() => onChange('')}
        />
        {forms.map((form) => {
          const action = ACTIONS[form.type] || ACTIONS.form;
          return (
            <ActionRow
              key={form.id}
              active={value === form.id}
              icon={action.icon}
              label={action.label}
              hint={counts[form.type] > 1 && form.label ? form.label : action.hint}
              onSelect={() => onChange(form.id)}
            />
          );
        })}
        {/* Both actions are always offered: picking one the page does not have
            yet adds its form block and points the button at it. */}
        {onAdd && !hasType('form') ? (
          <ActionRow
            icon={ACTIONS.form.icon}
            label={ACTIONS.form.label}
            hint="Adds a contact form block to this page."
            onSelect={() => onAdd('form')}
          />
        ) : null}
        {onAdd && !hasType('newsletter') ? (
          <ActionRow
            icon={ACTIONS.newsletter.icon}
            label={ACTIONS.newsletter.label}
            hint="Adds a signup block to this page."
            onSelect={() => onAdd('newsletter')}
          />
        ) : null}
      </div>
    </section>
  );
}
