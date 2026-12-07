import { Hammer, Loader2, Save } from 'lucide-react';
import PlatformIcon from '@/components/PlatformIcon';
import { domainOf } from '@/lib/validation';
import { targetLabel } from '@/lib/appTargets';
import { permissionLabels } from '@/lib/appPermissions';

function Row({ label, children }) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-border py-2.5 last:border-0">
      <span className="text-[11.5px] font-semibold uppercase tracking-wider text-muted-foreground">{label}</span>
      <span className="max-w-[68%] text-right text-[12.5px] font-semibold text-foreground">{children}</span>
    </div>
  );
}

export default function ReviewStep({ form, busy, isEditing, watermark = true, onSave, onBuild }) {
  const isDesktop = form.app_type === 'desktop';
  const tabs = form.nav_items.filter((item) => item.label && item.label.trim());
  const note = [
    isDesktop ? 'Each installer is packaged separately and published as its own download.' : null,
    watermark ? 'Builds on the Free plan include the “Built with staxcraft studio” badge.' : null,
    isDesktop
      ? 'Compiling takes a few minutes on the runner.'
      : 'Compiling takes a few minutes on the runner — you can watch every step live.',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-border bg-muted/40 px-4 py-1">
        <Row label="App type">{isDesktop ? 'Desktop app' : form.app_type === 'tv' ? 'Android TV app' : 'Mobile app'}</Row>
        <Row label="Website">{domainOf(form.website_url) || '—'}</Row>
        <Row label="App name">{form.app_name || '—'}</Row>
        {isDesktop ? null : (
          <Row label="Package ID">
            <span className="font-mono text-[11.5px]">{form.package_name || '—'}</span>
          </Row>
        )}
        {isDesktop ? null : (
          <Row label="Theme">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-3 w-3 rounded-full border border-border" style={{ backgroundColor: form.theme_color }} />
              <span className="font-mono text-[11.5px] uppercase">{form.theme_color}</span>
            </span>
          </Row>
        )}
        <Row label="Platforms">
          {form.platforms.map((platform) => targetLabel(platform)).join(', ') || '—'}
        </Row>
        <Row label="Permissions">{permissionLabels(form.permissions).join(' · ') || 'None requested'}</Row>
        {form.app_type !== 'mobile' ? null : (
          <Row label="Tabs">{tabs.length ? tabs.map((tab) => tab.label).join(' · ') : 'None'}</Row>
        )}
        <Row label="Assets">
          {[form.logo_url ? 'icon' : null, form.splash_screen_url ? 'splash' : null].filter(Boolean).join(' + ') || 'None yet'}
        </Row>
      </div>

      <p className="rounded-xl bg-soft-1 px-3.5 py-2.5 text-[11.5px] font-medium leading-relaxed text-muted-foreground">
        {note}
      </p>

      <div className="flex flex-col gap-2 sm:flex-row">
        {form.platforms.map((platform) => {
          const primary = platform === form.platforms[0];
          return (
            <button
              key={platform}
              type="button"
              onClick={() => onBuild(platform)}
              disabled={Boolean(busy)}
              className={
                'inline-flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-[12.5px] font-bold transition disabled:opacity-60 ' +
                (primary
                  ? 'bg-primary text-primary-foreground hover:brightness-110'
                  : 'bg-foreground text-background hover:opacity-90')
              }
            >
              {busy === platform ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <PlatformIcon platform={platform} size="xs" />
              )}
              Build {targetLabel(platform)}
            </button>
          );
        })}
        {isDesktop ? null : (
          <button
            type="button"
            onClick={onSave}
            disabled={Boolean(busy)}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-border px-4 py-2.5 text-[12.5px] font-bold transition hover:bg-muted disabled:opacity-60"
          >
            {busy === 'save' ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            {isEditing ? 'Save changes' : 'Save app'}
          </button>
        )}
      </div>

      <p className="flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
        <Hammer className="h-3 w-3" />
        Each build runs on your own GitHub Actions runner.
      </p>
    </div>
  );
}