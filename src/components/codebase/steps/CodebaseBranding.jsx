import AssetUploader from '@/components/wizard/AssetUploader';
import Field from '@/components/wizard/Field';

const inputClass =
  'h-10 w-full rounded-xl border border-input bg-card px-3 text-[13px] font-medium outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20';

const SPLASH = {
  mobile: {
    field: 'splash_screen_url',
    label: 'Phone splash screen',
    aspect: 'portrait',
    hint: 'Portrait PNG or JPG, 1080 × 1920 recommended — fitted to phone screens (stored publicly — anyone with the link can open them).',
  },
  desktop: {
    field: 'desktop_splash_screen_url',
    label: 'Desktop splash screen',
    aspect: 'desktop',
    hint: 'Landscape PNG or JPG, 1200 × 800 recommended — fitted to the desktop launch window (stored publicly — anyone with the link can open them).',
  },
  tv: {
    field: 'tv_splash_screen_url',
    label: 'Android TV splash screen',
    aspect: 'tv',
    hint: 'Landscape PNG or JPG, 1920 × 1080 recommended — fitted to television screens (stored publicly — anyone with the link can open them).',
  },
};

const ICON_HINTS = {
  mobile: 'Square PNG or JPG, 1024 × 1024 recommended. Every Android and iOS icon size is generated from this file (stored publicly — anyone with the link can open them).',
  desktop: 'Square PNG or JPG, 1024 × 1024 recommended. It becomes the installer and window icon on Windows, macOS and Linux (stored publicly — anyone with the link can open them).',
  tv: 'Square PNG or JPG, 1024 × 1024 recommended. It becomes the TV launcher icon and banner artwork (stored publicly — anyone with the link can open them).',
};

export default function CodebaseBranding({ form, errors, onChange }) {
  const splash = SPLASH[form.app_type] || SPLASH.mobile;
  const iconHint = ICON_HINTS[form.app_type] || ICON_HINTS.mobile;

  return (
    <div className="space-y-5">
      <Field
        label="App name"
        htmlFor="codebase-app-name"
        error={errors.app_name}
        hint={
          form.app_type === 'desktop'
            ? 'Shown in the installer and the window title.'
            : form.app_type === 'tv'
              ? 'Shown in the Android TV launcher.'
              : 'Shown under the app icon on the home screen.'
        }
      >
        <input
          id="codebase-app-name"
          value={form.app_name}
          onChange={(event) => onChange({ app_name: event.target.value })}
          placeholder="My offline app"
          maxLength={60}
          className={inputClass + (errors.app_name ? ' border-destructive' : '')}
          autoComplete="off"
        />
      </Field>

      <AssetUploader
        label="App icon"
        hint={iconHint}
        aspect="square"
        value={form.logo_url}
        onChange={(logo_url) => onChange({ logo_url })}
      />

      <AssetUploader
        label={splash.label}
        hint={splash.hint}
        aspect={splash.aspect}
        value={form[splash.field]}
        onChange={(url) => onChange({ [splash.field]: url })}
        bucket="splash-screens"
      />
    </div>
  );
}