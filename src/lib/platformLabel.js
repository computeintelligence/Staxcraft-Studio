const NATIVE_LABELS = {
  android: 'Android',
  android_tv: 'Android TV',
  ios: 'iOS',
};

/** The Android phone, Android TV and iOS targets read differently in the build views. */
export function nativePlatformLabel(platform) {
  return NATIVE_LABELS[platform] || 'Android';
}

export function nativeFileLabel(platform) {
  if (platform === 'ios') return 'iOS · .ipa';
  if (platform === 'android_tv') return 'Android TV · .apk';
  return 'Android · .apk';
}