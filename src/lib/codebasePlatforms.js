import { IOS_COMING_SOON } from '@/lib/appTargets';

export const MOBILE_PLATFORMS = [
  { id: 'android', label: 'Android', extension: 'APK / AAB' },
  { id: 'ios', label: 'iOS', extension: 'IPA', soon: IOS_COMING_SOON },
];

export const TV_PLATFORMS = [{ id: 'android_tv', label: 'Android TV', extension: 'TV APK' }];

export const DESKTOP_PLATFORMS = [
  { id: 'windows', label: 'Windows', extension: '.exe' },
  { id: 'macos', label: 'macOS', extension: '.dmg' },
  { id: 'linux', label: 'Linux', extension: '.AppImage' },
];

export const PLATFORM_LABELS = [...MOBILE_PLATFORMS, ...TV_PLATFORMS, ...DESKTOP_PLATFORMS].reduce((labels, platform) => {
  labels[platform.id] = platform.label;
  return labels;
}, {});

export const MAX_ZIP_BYTES = 100 * 1024 * 1024;

export function formatBytes(bytes) {
  if (!bytes) return '0 MB';
  const mb = bytes / (1024 * 1024);
  return `${mb >= 10 ? Math.round(mb) : mb.toFixed(1)} MB`;
}