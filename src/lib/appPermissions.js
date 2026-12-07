/** Every capability a user can switch on for one app. */
export const PERMISSIONS = [
  { key: 'push', label: 'Push notifications', hint: 'Ask for alerts the first time the app opens' },
  { key: 'camera', label: 'Camera', hint: 'Take photos and scan documents' },
  { key: 'microphone', label: 'Microphone', hint: 'Record voice notes and calls' },
  { key: 'location', label: 'Location', hint: 'Show nearby content and maps' },
  { key: 'photos', label: 'Photos', hint: 'Pick images from the device library' },
];

export const PERMISSION_KEYS = PERMISSIONS.map((item) => item.key);

const PLATFORM_LABELS = {
  android: 'Android',
  ios: 'iOS',
  android_tv: 'Android TV',
  windows: 'Windows',
  macos: 'macOS',
  linux: 'Linux',
};

/** Where each capability can actually be granted. */
export const PERMISSION_PLATFORMS = {
  push: ['android', 'android_tv', 'ios', 'windows', 'macos', 'linux'],
  camera: ['android', 'ios'],
  microphone: ['android', 'ios'],
  location: ['android', 'ios'],
  photos: ['android', 'ios'],
};

export function permissionSupported(key, platforms = []) {
  const allowed = PERMISSION_PLATFORMS[key] || [];
  return platforms.some((platform) => allowed.includes(platform));
}

/** Keeps only known capabilities, in catalog order, so a saved app always reads the same. */
export function normalizePermissions(value) {
  if (!Array.isArray(value)) return [];
  return PERMISSION_KEYS.filter((key) => value.includes(key));
}

export function permissionLabels(value) {
  const enabled = normalizePermissions(value);
  return enabled.map((key) => PERMISSIONS.find((item) => item.key === key)?.label || key);
}

/** The reason a capability cannot be switched on for the chosen platforms. */
export function unsupportedNote(key, platforms = []) {
  const allowed = PERMISSION_PLATFORMS[key] || [];
  const blocked = platforms.filter((platform) => !allowed.includes(platform)).map((platform) => PLATFORM_LABELS[platform] || platform);
  return blocked.length ? `Not available on ${blocked.join(', ')}` : '';
}

export const PERMISSIONS_NOTE =
  'Enabled permissions are declared in every build and the app asks for them the first time it opens.';
