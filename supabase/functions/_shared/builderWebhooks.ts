import { createServiceClient } from './supabaseShim.ts';
import { getGithubConfig } from './githubConfig.ts';
import { mergeArtifactUrls, normalizeArtifactKey, normalizeBuildStatus } from './builderArtifacts.ts';

const STATUS_COLUMN: Record<string, string> = {
  mobile: 'mobile_build_status',
  desktop: 'desktop_build_status',
};

/**
 * Completion endpoint for both builder pipelines.
 *
 * The runner posts `{ project_id, status, artifact_urls }` (or a single
 * `artifact_url` with `platform`). With BUILD_WEBHOOK_SECRET set, the shared
 * secret is required; without it, the callback is accepted only for a project
 * that is still compiling, the same rule the other build callbacks use.
 */
export async function handleBuilderBuildCallback(req: Request, target: string) {
  try {
    const body = await req.json().catch(() => ({}));
    const column = STATUS_COLUMN[target];
    if (!column) return Response.json({ error: 'Unknown build target.' }, { status: 400 });

    const config = await getGithubConfig();
    const expected = String(config.webhookSecret || '').trim();
    const provided = String(
      body.secret || req.headers.get('x-webhook-secret') || new URL(req.url).searchParams.get('secret') || ''
    ).trim();
    if (expected && provided !== expected) {
      return Response.json({ error: 'Invalid webhook secret.' }, { status: 401 });
    }

    const projectId = String(body.project_id || body.build_id || '').trim();
    if (!projectId) return Response.json({ error: 'project_id is required.' }, { status: 400 });

    const status = normalizeBuildStatus(body.status);
    if (!status) {
      return Response.json({ error: 'status must be completed, failed or building.' }, { status: 400 });
    }

    const base44 = createServiceClient();
    const project = await base44.asServiceRole.entities.BuilderProject.get(projectId).catch((error) =>
      error.status === 404 ? null : Promise.reject(error)
    );
    if (!project) return Response.json({ error: 'Builder project not found.' }, { status: 404 });

    if (!expected && project[column] !== 'building') {
      return Response.json({ error: 'This callback does not belong to a running build.' }, { status: 401 });
    }

    const incoming: Record<string, string> = {
      ...(body.artifact_urls && typeof body.artifact_urls === 'object' ? body.artifact_urls : {}),
    };
    if (body.artifact_url) {
      const key = normalizeArtifactKey(body.platform || body.target || (target === 'mobile' ? 'android' : ''));
      if (key) incoming[key] = body.artifact_url;
    }

    const artifactUrls = mergeArtifactUrls(project.artifact_urls, incoming);
    const updated = await base44.asServiceRole.entities.BuilderProject.update(project.id, {
      [column]: status,
      artifact_urls: artifactUrls,
    });

    return Response.json({
      ok: true,
      project_id: updated.id,
      status: updated[column],
      artifact_urls: artifactUrls,
    });
  } catch (error) {
    return Response.json({ error: error.message || 'Webhook failed.' }, { status: 500 });
  }
}
