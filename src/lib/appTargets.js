import { DESKTOP_PLATFORMS } from '@/lib/desktopPlatforms';

export const APP_TYPES = [
  { key: 'mobile', label: 'Mobile app', hint: 'Android and iOS phones and tablets' },
  { key: 'desktop', label: 'Desktop app', hint: 'Windows and macOS installers' },
  { key: 'tv', label: 'Android TV app', hint: 'Remote-first TV build with a TV launcher' },
];

/** Desktop targets offered by the wizard; Linux stays in the desktop builder. */
const DESKTOP_TARGETS = DESKTOP_PLATFORMS.filter((platform) => platform.key !== 'linux');

/**
 * iOS compilation is not switched on yet, so every surface offers it as
 * "Coming soon" instead of starting a build that cannot finish.
 */
export const IOS_COMING_SOON = true;

export function isComingSoon(key) {
  return IOS_COMING_SOON && key === 'ios';
}

export const TARGETS = {
  mobile: [
    { key: 'android', label: 'Android', file: '.apk / .aab' },
    { key: 'ios', label: 'iOS', file: '.ipa', soon: IOS_COMING_SOON },
  ],
  tv: [{ key: 'android_tv', label: 'Android TV', file: 'TV .apk', hint: 'Remote-first TV build with banner artwork' }],
  desktop: DESKTOP_TARGETS.map(({ key, label, file, hint }) => ({ key, label, file, hint })),
};

export function targetsFor(appType) {
  return TARGETS[appType] || TARGETS.mobile;
}

export function defaultTargets(appType) {
  return [targetsFor(appType)[0].key];
}

export function targetLabel(key) {
  const match = [...TARGETS.mobile, ...TARGETS.desktop, ...TARGETS.tv].find((target) => target.key === key);
  return match ? match.label : key;
}