export const DESKTOP_PLATFORMS = [
  {
    key: 'windows',
    label: 'Windows',
    file: '.exe',
    hint: 'Installer for Windows 10 and 11',
  },
  {
    key: 'macos',
    label: 'macOS',
    file: '.dmg',
    hint: 'Disk image for Apple silicon and Intel Macs',
  },
  {
    key: 'linux',
    label: 'Linux',
    file: '.AppImage',
    hint: 'Portable AppImage for most distributions',
  },
];

export const DESKTOP_KEYS = DESKTOP_PLATFORMS.map((item) => item.key);

export function platformMeta(key) {
  return DESKTOP_PLATFORMS.find((item) => item.key === key) || DESKTOP_PLATFORMS[0];
}

export function platformLabel(key) {
  return platformMeta(key).label;
}