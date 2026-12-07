import { Wand2 } from 'lucide-react';
import Field from '@/components/wizard/Field';
import { WEBSITE_URL_RE, suggestPackage } from '@/lib/validation';

const inputClass =
  'h-10 w-full rounded-xl border border-input bg-card px-3 text-[13px] font-medium outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20';

export default function StepBasics({ form, errors, onChange }) {
  const urlLooksValid = WEBSITE_URL_RE.test(String(form.website_url || '').trim());

  return (
    <div className="space-y-5">
      <Field
        label="App name"
        htmlFor="app_name"
        error={errors.app_name}
        hint={
          form.app_type === 'desktop'
            ? 'Shown in the installer and the window title.'
            : form.app_type === 'tv' ? 'Shown in the Android TV launcher.' : 'Shown under the app icon on the home screen.'
        }
      >
        <input
          id="app_name"
          value={form.app_name}
          onChange={(event) => onChange({ app_name: event.target.value })}
          placeholder="My Spaza Store"
          className={inputClass}
          autoComplete="off"
        />
      </Field>

      <Field
        label="Website URL"
        htmlFor="website_url"
        error={errors.website_url}
        hint={urlLooksValid ? 'Address looks valid — we wrap this site.' : 'Must start with https:// and include a domain.'}
      >
        <input
          id="website_url"
          value={form.website_url}
          onChange={(event) => onChange({ website_url: event.target.value })}
          placeholder="https://mywebsite.co.za"
          inputMode="url"
          className={inputClass + (errors.website_url ? ' border-destructive' : '')}
          autoComplete="off"
        />
      </Field>

      {form.app_type === 'desktop' ? null : (
        <Field
          label="Package / bundle ID"
          htmlFor="package_name"
          error={errors.package_name}
          hint={form.app_type === 'tv' ? 'Unique to your Android TV app in Google Play.' : 'Unique to your app in the Play Store and App Store.'}
        >
          <div className="flex gap-2">
            <input
              id="package_name"
              value={form.package_name}
              onChange={(event) => onChange({ package_name: event.target.value })}
              placeholder="com.company.myapp"
              className={inputClass + (errors.package_name ? ' border-destructive' : '')}
              autoComplete="off"
            />
            <button
              type="button"
              onClick={() => onChange({ package_name: suggestPackage(form.app_name) })}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-border bg-card px-3 text-[11.5px] font-bold transition hover:bg-muted"
            >
              <Wand2 className="h-3.5 w-3.5" />
              Auto
            </button>
          </div>
        </Field>
      )}
    </div>
  );
}