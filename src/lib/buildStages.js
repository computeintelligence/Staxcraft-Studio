export const BUILD_STAGES = [
  {
    name: 'Validating app manifest & assets',
    detail: 'Checking the website URL, icon and splash screen.',
  },
  {
    name: 'Generating native Capacitor wrapper',
    detail: 'Scaffolding the Android / iOS project from the template.',
  },
  {
    name: 'Injecting website URL & configs',
    detail: 'Writing the app id, colours and navigation into the wrapper.',
  },
  {
    name: 'Compiling the installable app',
    detail: 'Handing the build to the compiler queue.',
  },
  {
    name: 'Signing & preparing your download',
    detail: 'Producing the installable file and download link.',
  },
];

/** Build logs may name the internal compiler; the page keeps the app's own wording. */
function publicMessage(message) {
  const text = String(message || '');
  if (!text) return '';
  if (/github actions run\s*\d+/i.test(text)) return 'Your app is being compiled';
  if (/dispatched to\s+\S+\/\S+/i.test(text)) return 'Your app is being compiled';
  if (/compiler runner is working/i.test(text)) return 'Your app is being compiled';
  return text;
}

/**
 * Turns a build record into the staged checklist the UI shows.
 */
export function describeBuild(build) {
  const logs = build?.build_logs || [];
  const stages = BUILD_STAGES.map((stage, index) => {
    const log = logs.find((entry) => entry.stage === index);
    return {
      index,
      name: stage.name,
      detail: stage.detail,
      status: log?.status || 'pending',
      message: publicMessage(log?.message),
      at: log?.at || null,
    };
  });

  const done = stages.filter((stage) => stage.status === 'success').length;
  const failed = build?.status === 'failed';
  const progress = build?.status === 'success' ? 100 : Math.round((done / stages.length) * 100);

  return { stages, progress, done, failed };
}

export function buildProgress(build) {
  return describeBuild(build).progress;
}

export const PLATFORM_FILE = {
  android: '.apk',
  android_tv: '.apk',
  ios: '.ipa',
};