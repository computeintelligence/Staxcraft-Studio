import { FUNCTIONS_ORIGIN, githubFailure } from './githubConfig.ts';

/**
 * One target per build action. The mobile pipeline listens for `build_app`, the
 * desktop matrix pipeline for `build_desktop_app`; both receive the published
 * address plus the project id, and post back to their completion endpoint.
 */
export const BUILDER_TARGETS: Record<string, { event: string; callback: string; label: string }> = {
  mobile: { event: 'build_app', callback: 'mobile-build-complete', label: 'Mobile' },
  desktop: { event: 'build_desktop_app', callback: 'desktop-build-complete', label: 'Desktop' },
};

export function builderCallbackUrl(target: string): string {
  const config = BUILDER_TARGETS[target];
  return config && FUNCTIONS_ORIGIN ? `${FUNCTIONS_ORIGIN}/${config.callback}` : '';
}

const GH_HEADERS = {
  Accept: 'application/vnd.github+json',
  'X-GitHub-Api-Version': '2022-11-28',
  'Content-Type': 'application/json',
  'User-Agent': 'MyApps-Converter',
};

/**
 * Dispatches the compile. The payload keeps the three fields the pipelines are
 * contracted on (`target_url`, `app_name`, `project_id`) and adds the optional
 * offline bundle and callback details.
 */
export async function dispatchBuilderBuild({ github, project, target, zipUrl }: {
  github: { token: string; owner: string; repo: string };
  project: Record<string, any>;
  target: string;
  zipUrl?: string;
}) {
  const config = BUILDER_TARGETS[target];
  if (!config) throw new Error('Choose the mobile or desktop target.');

  const offline = Boolean(zipUrl);
  const payload: Record<string, unknown> = {
    target_url: project.published_url,
    app_name: project.app_name,
    project_id: project.id,
    // Older runner steps address the release and the build record by build_id.
    build_id: project.id,
    callback_url: builderCallbackUrl(target),
    ...(offline ? { build_type: 'zip', zip_url: zipUrl } : {}),
    ...(target === 'desktop'
      ? { platforms: ['windows', 'macos', 'linux'], platform: 'all' }
      : { platform: 'android' }),
    app_config: {
      app_name: project.app_name,
      website_url: project.published_url,
      project_id: project.id,
      platform: target === 'mobile' ? 'android' : 'all',
      ...(offline ? { build_type: 'zip', zip_url: zipUrl } : {}),
    },
  };

  const response = await fetch(`https://api.github.com/repos/${github.owner}/${github.repo}/dispatches`, {
    method: 'POST',
    signal: AbortSignal.timeout(15000),
    headers: { ...GH_HEADERS, Authorization: `Bearer ${github.token}` },
    body: JSON.stringify({ event_type: config.event, client_payload: payload }),
  });

  if (!response.ok) {
    const detail = await response.text().catch(() => '');
    throw new Error(githubFailure(response.status, detail, github.owner, github.repo));
  }

  return { event: config.event, callback_url: builderCallbackUrl(target) };
}
