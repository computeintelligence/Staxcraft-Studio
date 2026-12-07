import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Plus, Loader2, Pencil, Trash2, Smartphone, Apple, Globe, Hammer, RefreshCw } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { useToast } from '@/components/ui/use-toast';
import { Image } from '@/components/ui/image';
import { domainOf } from '@/lib/validation';
import PlatformIcon from '@/components/PlatformIcon';
import IconTile from '@/components/IconTile';
import { targetLabel } from '@/lib/appTargets';
import TvBuildButton from '@/components/tv/TvBuildButton';

/** Ink that stays legible on the app's own brand colour. */
function inkOn(hex) {
  const value = String(hex || '').replace('#', '');
  const full = value.length === 3 ? value.split('').map((char) => char + char).join('') : value;
  const red = parseInt(full.slice(0, 2), 16) || 0;
  const green = parseInt(full.slice(2, 4), 16) || 0;
  const blue = parseInt(full.slice(4, 6), 16) || 0;
  const luminance = (0.299 * red + 0.587 * green + 0.114 * blue) / 255;
  return luminance > 0.62 ? '#14112c' : '#ffffff';
}

function ProjectCard({ project, building, hasRelease, onBuild, onDelete }) {
  const platforms = project.platforms || [];
  const color = project.theme_color || '#4F46E5';

  return (
    <article className="group flex flex-col overflow-hidden rounded-[24px] border border-line bg-[hsl(var(--surface))] shadow-[0_1px_0_rgba(255,255,255,0.7)_inset,0_20px_44px_-34px_rgba(40,30,100,0.5)] transition-all duration-300 hover:-translate-y-1 hover:border-primary/25 hover:shadow-[0_1px_0_rgba(255,255,255,0.7)_inset,0_34px_64px_-34px_rgba(70,60,140,0.55)]">
      <div
        className="relative h-[92px] overflow-hidden"
        style={{ backgroundImage: `linear-gradient(135deg, ${color}52 0%, ${color}26 50%, ${color}0f 100%)` }}
      >
        <span
          className="pointer-events-none absolute -left-10 -top-14 h-36 w-36 rounded-full opacity-40 blur-2xl"
          style={{ backgroundColor: color }}
          aria-hidden="true"
        />
        <span
          className="pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full opacity-45 blur-2xl"
          style={{ backgroundColor: color }}
          aria-hidden="true"
        />
        <span
          className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-[#241a52]/[0.06]"
          aria-hidden="true"
        />
        <span className="absolute right-3 top-3 inline-flex items-center rounded-full bg-white/90 px-2.5 py-[3px] text-[9.5px] font-semibold text-[#241a52] shadow-[0_2px_8px_-4px_rgba(20,15,60,0.45)] ring-1 ring-inset ring-[#241a52]/[0.08] backdrop-blur-sm">
          {hasRelease ? 'Built' : 'Draft'}
        </span>
      </div>

      <div
        className="relative flex flex-1 flex-col px-4 pb-4"
        style={{ backgroundImage: `linear-gradient(180deg, ${color}12, transparent 42%)` }}
      >
        <div className="-mt-8 flex items-center justify-between gap-3">
          {project.logo_url ? (
            <Image
              src={project.logo_url}
              alt=""
              fittingType="fill"
              className="h-[58px] w-[58px] shrink-0 rounded-[18px] object-cover ring-4 ring-[hsl(var(--surface))] shadow-[0_14px_26px_-16px_rgba(20,17,44,0.55)]"
            />
          ) : (
            <span
              className="grid h-[58px] w-[58px] shrink-0 place-items-center rounded-[18px] text-[19px] font-extrabold ring-4 ring-[hsl(var(--surface))] shadow-[0_14px_26px_-16px_rgba(20,17,44,0.55)]"
              style={{ backgroundColor: color, color: inkOn(color) }}
            >
              {(project.app_name || 'A').charAt(0).toUpperCase()}
            </span>
          )}
        </div>

        <div className="mt-3 min-w-0">
          <h3 className="truncate text-[16.5px] font-bold leading-snug tracking-[-0.02em] text-ink">{project.app_name}</h3>
          <span
            aria-hidden="true"
            className="mt-1.5 block h-[2px] w-9 rounded-full"
            style={{ backgroundImage: `linear-gradient(90deg, ${color}, ${color}00)` }}
          />
          <p className="mt-1.5 flex items-center gap-1 text-[11.5px] font-medium text-ink-2">
            <Globe className="h-3 w-3 shrink-0" />
            <span className="truncate">{domainOf(project.website_url) || project.website_url}</span>
          </p>
        </div>

        <div className="mt-3.5 flex items-center gap-2 rounded-[12px] border border-line bg-muted/60 px-2.5 py-1.5">
          <p className="min-w-0 flex-1 truncate font-mono text-[10.5px] text-ink-2">{project.package_name}</p>
          <span
            className="shrink-0 rounded-full bg-[hsl(var(--surface))] px-2 py-0.5 text-[10px] font-bold text-accent-foreground shadow-[0_1px_0_rgba(255,255,255,0.8)_inset,0_1px_2px_rgba(40,30,100,0.08)]"
            title={`Next build: v${project.version_name || '1.0.0'} (build ${project.version_code || 1})`}
          >
            v{project.version_name || '1.0.0'}
          </span>
        </div>

        <div className="mb-4 mt-3 flex flex-wrap gap-1.5">
          {platforms.length ? (
            platforms.map((platform) => (
              <span
                key={platform}
                className="inline-flex items-center gap-1 rounded-full bg-muted px-2 py-0.5 text-[10.5px] font-bold capitalize text-ink-2"
              >
                {platform === 'android_tv' ? <PlatformIcon platform="android_tv" size="xs" /> : platform === 'ios' ? <Apple className="h-2.5 w-2.5" /> : <Smartphone className="h-2.5 w-2.5" />}
                {targetLabel(platform)}
              </span>
            ))
          ) : (
            <span className="text-[10.5px] font-semibold text-ink-2">No platforms</span>
          )}
        </div>

        <div className="mt-auto flex flex-wrap items-center gap-1.5 border-t border-border pt-3">
          {platforms.includes('android_tv') ? <TvBuildButton project={project} building={building} hasRelease={hasRelease} onBuild={onBuild} /> : null}
          {platforms.includes('android') ? (
            <button
              type="button"
              onClick={() => onBuild(project, 'android')}
              disabled={Boolean(building)}
              className="inline-flex items-center gap-1 rounded-full bg-primary px-3 py-1.5 text-[11px] font-bold text-primary-foreground transition hover:brightness-110 disabled:opacity-60"
            >
              {building === `${project.id}:android` ? (
                <Loader2 className="h-3 w-3 animate-spin" />
              ) : hasRelease ? (
                <RefreshCw className="h-3 w-3" />
              ) : (
                <Hammer className="h-3 w-3" />
              )}
              {hasRelease ? 'Update .apk' : 'Build .apk'}
            </button>
          ) : null}
          {platforms.includes('ios') ? (
            <span
              title="iOS builds are coming soon"
              className="inline-flex items-center gap-1 rounded-full border border-line bg-glass-2 px-3 py-1.5 text-[11px] font-semibold text-ink-3"
            >
              <Apple className="h-3 w-3" />
              iOS coming soon
            </span>
          ) : null}
          <Link
            to={`/apps/${project.id}/edit`}
            className="inline-flex items-center gap-1 rounded-full border border-line bg-glass-2 px-3 py-1.5 text-[11px] font-semibold text-ink transition-colors hover:text-primary"
          >
            <Pencil className="h-3 w-3" strokeWidth={1.7} />
            Edit
          </Link>
          <button
            type="button"
            onClick={() => onDelete(project)}
            aria-label={`Delete ${project.app_name}`}
            className="ml-auto grid h-7 w-7 place-items-center rounded-full text-ink-3 transition-colors hover:bg-muted hover:text-destructive"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </article>
  );
}

export default function Apps() {
  const [projects, setProjects] = useState([]);
  const [released, setReleased] = useState([]);
  const [loading, setLoading] = useState(true);
  const [building, setBuilding] = useState('');
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [page, buildPage] = await Promise.all([
          base44.entities.Project.filter({}, { sort: '-created_date', limit: 60 }),
          base44.entities.Build.filter({ status: 'success' }, { sort: '-created_date', limit: 200 }),
        ]);
        if (!cancelled) {
          setProjects(page.items);
          setReleased(buildPage.items.map((build) => build.project_id));
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleBuild = async (project, platform) => {
    setBuilding(`${project.id}:${platform}`);
    try {
      const response = await base44.functions.invoke('triggerBuild', { project_id: project.id, platform });
      const data = response?.data || {};
      if (data.build_id) {
        navigate(`/builds/${data.build_id}`);
        return;
      }
      toast({ variant: 'destructive', title: 'Build could not start', description: data.error || 'Please try again.' });
    } catch (err) {
      toast({
        variant: 'destructive',
        title: 'Build could not start',
        description: err?.response?.data?.error || err?.message || 'Please try again.',
      });
    } finally {
      setBuilding('');
    }
  };

  const handleDelete = async (project) => {
    const confirmed = window.confirm(`Delete “${project.app_name}”? Its build history stays in the list.`);
    if (!confirmed) return;
    try {
      await base44.entities.Project.delete(project.id);
      setProjects((prev) => prev.filter((item) => item.id !== project.id));
      toast({ title: 'App deleted' });
    } catch (err) {
      toast({ variant: 'destructive', title: 'Could not delete', description: err?.message });
    }
  };

  return (
    <div className="animate-fade-up space-y-5">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="page-title text-[26px] text-ink sm:text-[32px]">My Apps</h1>
          <p className="mt-1 text-[12.5px] font-medium text-muted-foreground">
            Every website you have wrapped into an installable app.
          </p>
        </div>
        <Link
          to="/app/new"
          className="ink-pill inline-flex items-center gap-2 px-4 py-2.5 text-[12.5px] font-semibold transition hover:brightness-110"
        >
          <Plus className="h-4 w-4" strokeWidth={1.7} />
          New App
        </Link>
      </header>

      {loading ? (
        <div className="flex min-h-[240px] items-center justify-center">
          <Loader2 className="h-6 w-6 animate-spin text-primary" />
        </div>
      ) : projects.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-card px-6 py-14 text-center">
          <IconTile size="lg" className="mx-auto">
            <Smartphone />
          </IconTile>
          <h2 className="mt-3 text-[15px] font-bold">No apps yet</h2>
          <p className="mx-auto mt-1 max-w-sm text-[12.5px] leading-relaxed text-muted-foreground">
            Turn your first website into a native Android or iOS app in four steps.
          </p>
          <Link
            to="/app/new"
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-[12.5px] font-bold text-primary-foreground"
          >
            <Plus className="h-4 w-4" />
            Create your first app
          </Link>
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {projects.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              building={building}
              hasRelease={released.includes(project.id)}
              onBuild={handleBuild}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}
    </div>
  );
}