import { Check } from 'lucide-react';
import AssetUploader from '@/components/wizard/AssetUploader';
import Field from '@/components/wizard/Field';

const PRESETS = ['#4F46E5', '#0EA5E9', '#10B981', '#F59E0B', '#EF4444', '#8B3FD0', '#0F172A'];

const SPLASH_FIELDS = {
  desktop: {
    field: 'desktop_splash_screen_url',
    label: 'Desktop splash screen',
    aspect: 'desktop',
    hint: 'Landscape image, 1200 × 800 recommended, sized for a desktop window while the app starts (stored publicly — anyone with the link can open them).',
  },
  tv: {
    field: 'tv_splash_screen_url',
    label: 'Android TV splash screen',
    aspect: 'tv',
    hint: 'Landscape image, 1920 × 1080 recommended — television screens are wide, not portrait (stored publicly — anyone with the link can open them).',
  },
  mobile: {
    field: 'splash_screen_url',
    label: 'Splash screen',
    aspect: 'portrait',
    hint: 'Portrait image, 1080 × 1920 recommended. It is scaled automatically for each phone size (stored publicly — anyone with the link can open them).',
  },
};

export default function StepBranding({ form, errors, onChange }) {
  const isDesktop = form.app_type === 'desktop';
  const splash = SPLASH_FIELDS[form.app_type] || SPLASH_FIELDS.mobile;

  return (
    <div className="space-y-5">
      <AssetUploader
        label="App icon"
        hint={
          isDesktop
            ? 'Square PNG or JPG, 1024 × 1024 recommended. It becomes the installer and window icon on Windows and macOS (stored publicly — anyone with the link can open them).'
            : 'Square PNG or JPG, 1024 × 1024 recommended. Every Android icon size is generated from this file (stored publicly — anyone with the link can open them).'
        }
        value={form.logo_url}
        onChange={(logo_url) => onChange({ logo_url })}
        aspect="square"
      />

      <AssetUploader
        label={splash.label}
        hint={splash.hint}
        value={form[splash.field]}
        onChange={(url) => onChange({ [splash.field]: url })}
        aspect={splash.aspect}
        bucket="splash-screens"
      />

      {isDesktop ? (
        <p className="rounded-xl bg-soft-2 px-3.5 py-2.5 text-[11.5px] font-medium leading-relaxed text-muted-foreground">
          Desktop installers use the icon and splash screen only — mobile-only settings such as the theme colour and bottom tabs
          are skipped.
        </p>
      ) : (
        <Field label="Theme colour" error={errors.theme_color} hint={form.app_type === 'tv' ? 'Used for your TV app branding and splash background.' : 'Used for the header, active tab and splash background.'}>
          <div className="flex flex-wrap items-center gap-2">
            <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-border bg-card px-2.5 py-1.5">
              <span className="h-6 w-6 rounded-lg border border-border" style={{ backgroundColor: form.theme_color }} />
              <span className="font-mono text-[11.5px] font-semibold uppercase">{form.theme_color}</span>
              <input
                type="color"
                value={form.theme_color}
                onChange={(event) => onChange({ theme_color: event.target.value })}
                className="sr-only"
                aria-label="Pick theme colour"
              />
            </label>
            {PRESETS.map((color) => {
              const active = form.theme_color.toLowerCase() === color.toLowerCase();
              return (
                <button
                  key={color}
                  type="button"
                  onClick={() => onChange({ theme_color: color })}
                  aria-label={`Use ${color}`}
                  aria-pressed={active}
                  className="grid h-7 w-7 place-items-center rounded-lg border border-border transition hover:scale-105"
                  style={{ backgroundColor: color }}
                >
                  {active ? <Check className="h-3.5 w-3.5 text-white" /> : null}
                </button>
              );
            })}
          </div>
        </Field>
      )}
    </div>
  );
}