import { Loader2, Tv } from 'lucide-react';

export default function TvBuildButton({ project, building, hasRelease, onBuild }) {
  return (
    <button type="button" onClick={() => onBuild(project, 'android_tv')} disabled={Boolean(building)}
      className="inline-flex items-center gap-1 rounded-full bg-primary px-3 py-1.5 text-[11px] font-bold text-primary-foreground transition hover:brightness-110 disabled:opacity-60">
      {building === `${project.id}:android_tv` ? <Loader2 className="h-3 w-3 animate-spin" /> : <Tv className="h-3 w-3" />}
      {hasRelease ? 'Update TV .apk' : 'Build TV .apk'}
    </button>
  );
}