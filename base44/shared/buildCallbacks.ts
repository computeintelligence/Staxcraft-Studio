import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { getGithubConfig } from './githubConfig.ts';
import { composeLogs } from './buildStages.ts';
import { refreshProjectBuildState } from './projectBuildState.ts';

/** Constant-time compare, so a wrong secret cannot be guessed one character at a time. */
function sameSecret(provided: string, expected: string) {
  if (provided.length !== expected.length) return false;
  let diff = 0;
  for (let index = 0; index < provided.length; index += 1) {
    diff |= provided.charCodeAt(index) ^ expected.charCodeAt(index);
  }
  return diff === 0;
}

/** GitHub Actions is the caller, so the shared secret is the only check. */
function authorize(req, body) {
  const { webhookSecret } = getGithubConfig();
  if (!webhookSecret) {
    return { ok: false, response: Response.json({ error: 'BUILD_WEBHOOK_SECRET is not configured.' }, { status: 503 }) };
  }
  const url = new URL(req.url);
  const provided = String(
    body.secret || req.headers.get('x-webhook-secret') || url.searchParams.get('secret') || ''
  ).trim();
  if (!sameSecret(provided, webhookSecret.trim())) {
    return { ok: false, response: Response.json({ error: 'Invalid webhook secret.' }, { status: 401 }) };
  }
  return { ok: true };
}

function readArtifact(body) {
  const succeeded = body.status === 'success' || body.status === 'succeeded';
  const artifactUrl = typeof body.artifact_url === 'string' ? body.artifact_url.slice(0, 2000) : '';
  if (succeeded && !artifactUrl) {
    return { error: Response.json({ error: 'artifact_url is required for a successful build.' }, { status: 400 }) };
  }
  return { succeeded, artifactUrl };
}

/** Android / iOS completion from the mobile compiler. */
export async function handleMobileBuildCallback(req) {
  try {
    const body = await req.json().catch(() => ({}));
    const auth = authorize(req, body);
    if (!auth.ok) return auth.response;

    const buildId = body.build_id;
    if (!buildId) return Response.json({ error: 'build_id is required.' }, { status: 400 });

    const base44 = createClientFromRequest(req);
    const build = await base44.asServiceRole.entities.Build.get(buildId).catch((error) =>
      error.status === 404 ? null : Promise.reject(error)
    );
    if (!build) return Response.json({ error: 'Build not found.' }, { status: 404 });

    const artifact = readArtifact(body);
    if (artifact.error) return artifact.error;

    const updated = await base44.asServiceRole.entities.Build.update(build.id, {
      status: artifact.succeeded ? 'success' : 'failed',
      artifact_url: artifact.succeeded ? artifact.artifactUrl : '',
      build_logs: composeLogs(build.build_logs, {
        succeeded: artifact.succeeded,
        message: String(body.message || 'Compilation failed'),
      }),
    });

    await refreshProjectBuildState(base44, updated.project_id).catch(() => null);

    return Response.json({ ok: true, build_id: updated.id, status: updated.status });
  } catch (error) {
    return Response.json({ error: error.message || 'Webhook failed.' }, { status: 500 });
  }
}

/** Windows / macOS / Linux completion from the desktop compiler. */
export async function handleDesktopBuildCallback(req) {
  try {
    const body = await req.json().catch(() => ({}));
    const auth = authorize(req, body);
    if (!auth.ok) return auth.response;

    const buildId = body.build_id;
    if (!buildId) return Response.json({ error: 'build_id is required.' }, { status: 400 });

    const base44 = createClientFromRequest(req);
    const record = await base44.asServiceRole.entities.DesktopBuild.get(buildId).catch((error) =>
      error.status === 404 ? null : Promise.reject(error)
    );
    if (!record) return Response.json({ error: 'Desktop build not found.' }, { status: 404 });

    if (body.platform && body.platform !== record.platform) {
      return Response.json({ error: 'This callback belongs to a different operating system.' }, { status: 400 });
    }

    const artifact = readArtifact(body);
    if (artifact.error) return artifact.error;

    const updated = await base44.asServiceRole.entities.DesktopBuild.update(record.id, {
      status: artifact.succeeded ? 'success' : 'failed',
      artifact_url: artifact.succeeded ? artifact.artifactUrl : '',
      file_name: artifact.succeeded ? String(body.file_name || '').slice(0, 120) : '',
      message: artifact.succeeded ? '' : String(body.message || 'The desktop compiler stopped.').slice(0, 600),
    });

    await refreshProjectBuildState(base44, updated.project_id).catch(() => null);

    return Response.json({ ok: true, build_id: updated.id, status: updated.status });
  } catch (error) {
    return Response.json({ error: error.message || 'Webhook failed.' }, { status: 500 });
  }
}