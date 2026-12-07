import { Link } from 'react-router-dom';
import { History } from 'lucide-react';
import { domainOf } from '@/lib/validation';
import DeviceMockup from '@/components/dashboard/DeviceMockup';

function platformTag(project) {
  const platforms = project.platforms || [];
  if (platforms.includes('android_tv')) return 'Android TV';
  if (platforms.includes('ios')) return 'iOS';
  if (platforms.includes('android')) return 'Android';
  return 'Draft';
}

function primaryPlatform(project) {
  const platforms = project.platforms || [];
  if (platforms.includes('ios')) return 'ios';
  if (platforms.includes('android_tv')) return 'android_tv';
  if (platforms.includes('android')) return 'android';
  return null;
}

export default function AppCard({ project }) {
  const color = project.theme_color || '#4F46E5';

  return (
    <Link
      to={`/builds?app=${project.id}`}
      title={`Build history for ${project.app_name || 'this app'}`}
      className="group flex flex-col overflow-hidden rounded-[18px] border border-surface-line bg-[hsl(var(--surface))] p-1.5 shadow-[0_12px_26px_-22px_rgba(40,30,100,0.45)] transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_20px_38px_-24px_rgba(40,30,100,0.5)]"
    >
      <div
        className="relative aspect-[4/5] overflow-hidden rounded-[13px] ring-1 ring-inset ring-[#241a52]/[0.07]"
        style={{
          backgroundImage: `linear-gradient(158deg, #ffffff 0%, ${color}26 56%, ${color}45 100%)`,
        }}
      >
        <span
          className="pointer-events-none absolute -left-8 -top-10 h-28 w-28 rounded-full opacity-40 blur-2xl"
          style={{ backgroundColor: color }}
          aria-hidden="true"
        />
        <span
          className="pointer-events-none absolute inset-x-2 bottom-0 h-[46%] rounded-[50%] bg-white/80 blur-xl"
          aria-hidden="true"
        />

        <span className="absolute left-2 top-2 z-10 rounded-full bg-white/95 px-2 py-[3px] text-[9px] font-semibold text-[#1d1b33] shadow-[0_2px_8px_-4px_rgba(20,15,60,0.45)] ring-1 ring-inset ring-[#241a52]/[0.07] backdrop-blur-sm">
          {platformTag(project)}
        </span>

        <div className="absolute inset-x-0 bottom-0 top-6 flex items-center justify-center px-3 pb-1.5">
          <DeviceMockup
            className="h-full w-auto"
            name={project.app_name}
            themeColor={color}
            logoUrl={project.logo_url}
            splashUrl={project.splash_screen_url || project.tv_splash_screen_url}
            platform={primaryPlatform(project)}
          />
        </div>
      </div>

      <div className="min-w-0 px-1.5 pb-1 pt-2.5">
        <h3 className="truncate text-[12.5px] font-semibold leading-tight text-ink">{project.app_name || 'Untitled app'}</h3>
        <p className="mt-0.5 truncate text-[11px] text-ink-2">
          {domainOf(project.website_url) || project.website_url || 'No website yet'}
        </p>
        <p className="mt-1 inline-flex items-center gap-1 text-[10.5px] font-semibold text-primary">
          <History className="h-3 w-3" strokeWidth={2.1} />
          Build history
        </p>
      </div>
    </Link>
  );
}
