import PlatformIcon from '@/components/PlatformIcon';

const PLATFORMS = ['windows', 'macos', 'linux', 'android', 'android_tv', 'ios'];

export default function TargetRow() {
  return (
    <div className="mt-6 flex flex-wrap items-center justify-center gap-2 text-[12px] text-ink-3">
      <span>Builds for</span>
      {PLATFORMS.map((platform) => (
        <PlatformIcon key={platform} platform={platform} size="xs" />
      ))}
    </div>
  );
}