export const STAGE_NAMES = [
  'Validating app manifest & assets',
  'Generating native Capacitor wrapper',
  'Injecting website URL & configs',
  'Dispatching GitHub Actions compiler runner',
  'Signing binary & generating download link',
];

/** Android, Android TV and iOS name themselves differently in build messages. */
export function platformLabel(platform: string) {
  if (platform === 'ios') return 'iOS';
  if (platform === 'android_tv') return 'Android TV';
  return 'Android';
}

export function stageLog(stage: number, status: string, message: string) {
  return { stage, name: STAGE_NAMES[stage], status, message, at: new Date().toISOString() };
}

/** Rebuilds the five pipeline steps for a finished build. */
export function composeLogs(
  existing: any,
  { succeeded, message }: { succeeded: boolean; message?: string }
) {
  const entries = Array.isArray(existing) ? existing : [];
  const now = new Date().toISOString();

  return STAGE_NAMES.map((name, index) => {
    const previous = entries.find((entry: any) => entry.stage === index);
    if (index < 4) {
      return { stage: index, name, status: 'success', message: previous?.message || '', at: previous?.at || now };
    }
    return succeeded
      ? { stage: index, name, status: 'success', message: 'Signed binary uploaded to storage', at: now }
      : {
          stage: index,
          name,
          status: 'failed',
          message: String(message || 'Compilation failed').slice(0, 600),
          at: now,
        };
  });
}