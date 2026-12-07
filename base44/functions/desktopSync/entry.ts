import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { getGithubConfig } from '../../shared/githubConfig.ts';
import { PLATFORM_EXTENSIONS } from '../../shared/desktopWorkflow.ts';
import { githubHeaders } from '../../shared/workflowTemplate.ts';

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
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

    const github = getGithubConfig();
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
    return Response.json({ build: updated });
  } catch (error) {
    return Response.json({ error: error.message || 'The build status could not be refreshed.' }, { status: 500 });
  }
}