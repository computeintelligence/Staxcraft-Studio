import { useState } from 'react';
import { Loader2, Rocket } from 'lucide-react';
import PlatformIcon from '@/components/PlatformIcon';
import AssetUploader from '@/components/wizard/AssetUploader';
import PermissionsPicker from '@/components/PermissionsPicker';
import { DESKTOP_PLATFORMS } from '@/lib/desktopPlatforms';
import { cn } from '@/lib/utils';

const fieldClass =
  'w-full rounded-xl border border-input bg-background px-3 py-2.5 text-[13px] font-medium outline-none transition focus:border-primary focus:ring-2 focus:ring-ring/25';

export default function DesktopBuildForm({ onCompile, busy }) {
  const [appName, setAppName] = useState('');
  const [targetUrl, setTargetUrl] = useState('');
  const [selected, setSelected] = useState(['windows']);
  const [logoUrl, setLogoUrl] = useState('');
  const [splashUrl, setSplashUrl] = useState('');
  const [permissions, setPermissions] = useState([]);
  const [error, setError] = useState('');

  const toggle = (key) => {
    setSelected((prev) => (prev.includes(key) ? prev.filter((item) => item !== key) : [...prev, key]));
  };

  const submit = async (event) => {
    event.preventDefault();
    setError('');

    const name = appName.trim();
    const url = targetUrl.trim();
    if (!name) {
      setError('Give your desktop app a name.');
      return;
    }
    if (!/^https?:\/\/.+\..+/i.test(url)) {
      setError('Enter the full website address, starting with https://');
      return;
    }
    if (selected.length === 0) {
      setError('Choose at least one operating system.');
      return;
    }

    try {
      await onCompile({
        app_name: name,
        target_url: url,
        platforms: selected,
        permissions,
        logo_url: logoUrl,
        splash_screen_url: splashUrl,
      });
      setAppName('');
      setTargetUrl('');
      setLogoUrl('');
      setSplashUrl('');
      setPermissions([]);
    } catch (err) {
      setError(err?.response?.data?.error || err?.message || 'The build could not be started.');
    }
  };

  return (
    <form onSubmit={submit} className="rounded-2xl border border-border bg-card p-4 sm:p-5">
      <h2 className="text-[14px] font-bold">Describe your desktop app</h2>
      <p className="mt-0.5 text-[11.5px] font-medium text-muted-foreground">
        Your website opens in a native window with its own tabbed browser and is packaged per operating system.
      </p>

      <div className="mt-4 space-y-3">
        <label className="block">
          <span className="text-[11.5px] font-bold text-muted-foreground">Product name</span>
          <input
            value={appName}
            onChange={(event) => setAppName(event.target.value)}
            placeholder="Nova Desk"
            maxLength={60}
            className={cn(fieldClass, 'mt-1.5')}
          />
        </label>

        <label className="block">
          <span className="text-[11.5px] font-bold text-muted-foreground">Website URL</span>
          <input
            value={targetUrl}
            onChange={(event) => setTargetUrl(event.target.value)}
            placeholder="https://nova.example.com"
            inputMode="url"
            className={cn(fieldClass, 'mt-1.5')}
          />
        </label>
      </div>

      <fieldset className="mt-4">
        <legend className="text-[11.5px] font-bold text-muted-foreground">Operating systems</legend>
        <div className="mt-1.5 grid gap-2 sm:grid-cols-3">
          {DESKTOP_PLATFORMS.map((platform) => {
            const active = selected.includes(platform.key);
            return (
              <button
                key={platform.key}
                type="button"
                aria-pressed={active}
                onClick={() => toggle(platform.key)}
                className={cn(
                  'rounded-xl border px-3 py-2.5 text-left transition',
                  active
                    ? 'border-primary bg-accent shadow-sm'
                    : 'border-border bg-background hover:border-primary/40 hover:bg-muted/50'
                )}
              >
                <span className="flex items-center gap-2">
                  <PlatformIcon platform={platform.key} size="xs" />
                  <span className="text-[12.5px] font-bold">{platform.label}</span>
                </span>
                <span className="mt-1.5 block font-mono text-[10.5px] text-muted-foreground">{platform.file}</span>
              </button>
            );
          })}
        </div>
      </fieldset>

      <PermissionsPicker
        className="mt-4"
        value={permissions}
        platforms={selected}
        onChange={setPermissions}
      />

      <div className="mt-4 space-y-4 border-t border-border pt-4">
        <AssetUploader
          label="App icon"
          hint="Square PNG or JPG, 1024 × 1024 recommended. It becomes the installer and window icon on every system (stored publicly — anyone with the link can open them)."
          aspect="square"
          value={logoUrl}
          onChange={setLogoUrl}
        />
        <AssetUploader
          label="Desktop splash screen"
          hint="Landscape PNG or JPG, 1200 × 800 recommended — fitted to the desktop launch window (stored publicly — anyone with the link can open them)."
          aspect="desktop"
          value={splashUrl}
          onChange={setSplashUrl}
          bucket="splash-screens"
        />
      </div>

      {error ? (
        <p className="mt-3 rounded-xl border border-destructive/30 bg-destructive/10 px-3 py-2 text-[11.5px] font-semibold text-destructive">
          {error}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={busy}
        className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-[12.5px] font-bold text-primary-foreground transition hover:brightness-110 disabled:opacity-60"
      >
        {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Rocket className="h-4 w-4" />}
        {busy
          ? 'Starting the compilers…'
          : `Compile ${selected.length === 1 ? '1 app' : `${selected.length} apps`}`}
      </button>
    </form>
  );
}