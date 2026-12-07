import PlatformIcon from '@/components/PlatformIcon';

export default function TvBuildTarget() {
  return (
    <div className="rounded-xl border border-primary/30 bg-accent p-4">
      <div className="flex items-center gap-3">
        <PlatformIcon platform="android_tv" size="md" />
        <div>
          <p className="text-[13px] font-bold">Android TV only</p>
          <p className="text-[11.5px] font-medium text-muted-foreground">Dedicated TV APK · Remote navigation · TV launcher</p>
        </div>
      </div>
      <p className="mt-3 text-[11.5px] leading-relaxed text-muted-foreground">
        This converter builds an Android TV app, not a phone or desktop app.
      </p>
    </div>
  );
}