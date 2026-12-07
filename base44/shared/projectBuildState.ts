const ARTIFACT_KEYS = ['android', 'android_tv', 'ios', 'windows', 'macos', 'linux'];

/**
 * Turns a set of per-platform build statuses into the single status the
 * dashboard shows for mobile or desktop compilation.
 */
function rollup(statuses: string[], fallback = 'idle') {
  if (statuses.length === 0) return fallback || 'idle';
  if (statuses.some((status) => status === 'queued' || status === 'building')) return 'building';
  if (statuses.every((status) => status === 'success')) return 'completed';
  if (statuses.some((status) => status === 'failed')) return 'failed';
  return fallback || 'idle';
}

const newest = (a: any, b: any) => String(a.created_date || '').localeCompare(String(b.created_date || ''));

/**
 * Recomputes a codebase project's roll-up statuses and download links from the
 * build records that belong to it. Called by both completion webhooks, so the
 * dashboard reflects the GitHub run without polling.
 */
export async function refreshProjectBuildState(base44, projectId: string | undefined | null) {
  if (!projectId) return null;

  const project = await base44.asServiceRole.entities.Project.get(projectId).catch((error) =>
    error.status === 404 ? null : Promise.reject(error)
  );
  if (!project) return null;

  const [mobilePage, desktopPage] = await Promise.all([
    base44.asServiceRole.entities.Build.filter({ project_id: projectId }, { limit: 60 }),
    base44.asServiceRole.entities.DesktopBuild.filter({ project_id: projectId }, { limit: 60 }),
  ]);

  const mobileBuilds = [...(mobilePage.items || [])].sort(newest);
  const desktopBuilds = [...(desktopPage.items || [])].sort(newest);

  const artifacts = {};
  for (const build of [...mobileBuilds, ...desktopBuilds]) {
    if (build.status !== 'success' || !build.artifact_url) continue;
    const key = ARTIFACT_KEYS.includes(build.platform) ? build.platform : null;
    if (key) artifacts[key] = build.artifact_url;
  }

  const mobileStatus = rollup(mobileBuilds.map((build) => build.status), project.mobile_build_status);
  const desktopStatus = rollup(desktopBuilds.map((build) => build.status), project.desktop_build_status);

  const hasArtifactChange = ARTIFACT_KEYS.some(
    (key) => (artifacts[key] || '') !== ((project.build_artifacts || {})[key] || '')
  );

  const patch: any = {};
  if (mobileStatus !== project.mobile_build_status) patch.mobile_build_status = mobileStatus;
  if (desktopStatus !== project.desktop_build_status) patch.desktop_build_status = desktopStatus;
  if (hasArtifactChange) patch.build_artifacts = artifacts;

  if (Object.keys(patch).length === 0) return project;

  return await base44.asServiceRole.entities.Project.update(project.id, patch);
}