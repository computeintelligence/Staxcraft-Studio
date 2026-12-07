import PlatformButton from '@/components/codebase/PlatformButton';
import PermissionsPicker from '@/components/PermissionsPicker';
import NavBuilder from '@/components/wizard/NavBuilder';
import TvBuildTarget from '@/components/tv/TvBuildTarget';
import { DESKTOP_PLATFORMS, MOBILE_PLATFORMS } from '@/lib/codebasePlatforms';

export default function CodebasePlatforms({ form, errors, onToggle, onChange }) {
  const permissions = (
    <PermissionsPicker
      value={form.permissions}
      platforms={form.platforms}
      onChange={(next) => onChange({ permissions: next })}
    />
  );

  // The tabs are drawn over every page of the compiled app, so each one opens a
  // route of the app itself.
  const navItems = (
    <div>
      <NavBuilder items={form.nav_items || []} onChange={(nav_items) => onChange({ nav_items })} />
      <p className="mt-1.5 text-[11.5px] font-medium text-muted-foreground">
        Each tab opens a page of your app — use a route such as /shop, or leave it blank for the home page.
      </p>
      {errors.nav_items ? (
        <p className="mt-1 text-[11.5px] font-semibold text-destructive" role="alert">
          {errors.nav_items}
        </p>
      ) : null}
    </div>
  );

  if (form.app_type === 'tv') {
    return (
      <div className="space-y-5">
        <TvBuildTarget />
        {permissions}
      </div>
    );
  }

  const platforms = form.app_type === 'desktop' ? DESKTOP_PLATFORMS : MOBILE_PLATFORMS;

  return (
    <div className="space-y-5">
      <div>
        <p className="text-[12px] font-semibold text-foreground">
          {form.app_type === 'desktop' ? 'Operating systems' : 'Target platforms'}
        </p>
        <p className="mt-0.5 text-[11.5px] font-medium text-muted-foreground">
          Each choice becomes its own installer, built on the cloud runner.
        </p>
        <div className="mt-2.5 grid gap-2 sm:grid-cols-3">
          {platforms.map((platform) => (
            <PlatformButton
              key={platform.id}
              platform={platform}
              active={form.platforms.includes(platform.id)}
              onToggle={onToggle}
            />
          ))}
        </div>
        {errors.platforms ? (
          <p className="mt-1.5 text-[11.5px] font-semibold text-destructive" role="alert">
            {errors.platforms}
          </p>
        ) : null}
      </div>

      {permissions}
      {form.app_type === 'mobile' ? navItems : null}
    </div>
  );
}
