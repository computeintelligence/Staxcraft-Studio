import { ArrowLeft, HardDrive, Loader2 } from 'lucide-react';
import { PLATFORM_LABELS } from '@/lib/codebasePlatforms';
import { permissionLabels } from '@/lib/appPermissions';
import { navRoute } from '@/lib/navItems';

const TYPE_LABELS = { mobile: 'Mobile app', desktop: 'Desktop app', tv: 'Android TV app' };

function Row({ label, children }) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-border py-2.5 last:border-0">
      <span className="text-[11.5px] font-semibold uppercase tracking-wider text-muted-foreground">{label}</span>
      <span className="max-w-[68%] text-right text-[12.5px] font-semibold text-foreground">{children}</span>
    </div>
  );
}

function sourceLabel(form) {
  if (form.source === 'github') return form.repo ? `${form.repo} · ${form.branch}` : 'GitHub repository';
  if (form.source === 'companion') return form.file?.name || 'Desktop companion archive';
  return form.file?.name || 'ZIP archive';
}

export default function CodebaseReview({ form, busy, stage, error, onCompile, onBack }) {
  const platforms = form.platforms.map((key) => PLATFORM_LABELS[key] || key);
  const assets = [
    form.logo_url ? 'icon' : null,
    form.splash_screen_url || form.desktop_splash_screen_url || form.tv_splash_screen_url ? 'splash' : null,
  ].filter(Boolean);

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-border bg-muted/40 px-4 py-1">
        <Row label="App type">{TYPE_LABELS[form.app_type] || '—'}</Row>
        <Row label="Source">{sourceLabel(form)}</Row>
        <Row label="App name">{form.app_name || '—'}</Row>
        <Row label="Original site">{form.site_url || 'Not set'}</Row>
        <Row label="Database">{form.supabase_url ? 'Supabase connected' : 'Not connected'}</Row>
        <Row label="Platforms">{platforms.join(', ') || '—'}</Row>
        <Row label="Permissions">{permissionLabels(form.permissions).join(' · ') || 'None requested'}</Row>
        <Row label="Bottom tabs">
          {form.app_type === 'mobile'
            ? (form.nav_items || [])
                .filter((item) => item.label?.trim())
                .map((item) => `${item.label.trim()} → ${navRoute(item.url)}`)
                .join(' · ') || 'None'
            : 'Not available'}
        </Row>
        <Row label="Assets">{assets.join(' + ') || 'None yet'}</Row>
      </div>

      <p className="rounded-xl bg-soft-1 px-3.5 py-2.5 text-[11.5px] font-medium leading-relaxed text-muted-foreground">
        The archive is downloaded, bundled for every chosen platform and compiled on the runner. You can leave this page
        while it runs — the installers appear under codebase apps.
      </p>

      {error ? (
        <p className="rounded-xl border border-destructive/30 bg-destructive/10 px-3 py-2 text-[11.5px] font-semibold text-destructive" role="alert">
          {error}
        </p>
      ) : null}

      <div className="flex flex-col gap-2 sm:flex-row">
        <button
          type="button"
          onClick={onBack}
          disabled={busy}
          className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-border px-4 py-2.5 text-[12.5px] font-bold transition hover:bg-muted disabled:opacity-60"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back
        </button>
        <button
          type="button"
          onClick={onCompile}
          disabled={busy}
          className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-[12.5px] font-bold text-primary-foreground transition hover:brightness-110 disabled:opacity-60"
        >
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <HardDrive className="h-4 w-4" />}
          {stage || 'Compile codebase'}
        </button>
      </div>
    </div>
  );
}