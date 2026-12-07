import { serve } from '../_shared/serve.ts';

import { createClientFromRequest } from '../_shared/supabaseShim.ts';
import { getGithubConfig } from '../_shared/githubConfig.ts';
import { PLATFORM_EXTENSIONS } from '../_shared/desktopWorkflow.ts';
import { githubHeaders } from '../_shared/workflowTemplate.ts';
import { refreshProjectBuildState } from '../_shared/projectBuildState.ts';

async function handler(req) {
  try {
    const base44 = await createClientFromRequest(req);
    const user = await base44.auth
      .me()
      .catch((error) => (error.status === 401 ? null : Promise.reject(error)));
    if (!user) return Response.json({ error: 'Please sign in.' }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const buildId = body.build_id;
    if (!buildId) return Response.json({ error: 'build_id is required.' }, { status: 400 });

    const record = await base44.entities.DesktopBuild.get(buildId).catch((error) =>
      error.status === 404 ? null : Promise.reject(error)
    );
    if (!record) return Response.json({ error: 'Desktop build not found.' }, { status: 404 });

    // A failed build has nothing to link, and a finished one is re-checked so a
    // link saved before the asset name was known is replaced with the real one.
    if (record.status === 'failed') {
      return Response.json({ build: record });
    }

    const github = await getGithubConfig();
    if (!github.configured || !record.release_tag) return Response.json({ build: record });

    const response = await fetch(
      `https://api.github.com/repos/${github.owner}/${github.repo}/releases/tags/${encodeURIComponent(record.release_tag)}`,
      { signal: AbortSignal.timeout(10000), headers: githubHeaders(github.token) }
    );
    if (!response.ok) return Response.json({ build: record });

    const release = await response.json().catch(() => ({}));
    const extension = String(PLATFORM_EXTENSIONS[record.platform] || '').toLowerCase();
    const asset = (Array.isArray(release.assets) ? release.assets : []).find((item) =>
      String(item.name || '').toLowerCase().endsWith(`.${extension}`)
    );
    if (!asset) return Response.json({ build: record });

    // Already pointing at the right file, so nothing is rewritten.
    if (record.status === 'success' && record.artifact_url === asset.browser_download_url) {
      return Response.json({ build: record });
    }

    const updated = await base44.entities.DesktopBuild.update(record.id, {
      status: 'success',
      artifact_url: asset.browser_download_url,
      file_name: asset.name,
      message: '',
    });
    // Keep the app card in step when the desktop webhook was missed.
    await refreshProjectBuildState(base44, updated.project_id).catch(() => null);
    return Response.json({ build: updated });
  } catch (error) {
    return Response.json({ error: error.message || 'The build status could not be refreshed.' }, { status: 500 });
  }
}
serve(handler);
