import { createServiceClient } from './supabaseShim.ts';
import { getGithubConfig } from './githubConfig.ts';
import { composeLogs } from './buildStages.ts';
import { refreshProjectBuildState } from './projectBuildState.ts';

const RUNNING = new Set(['queued', 'building']);

/**
 * GitHub Actions is the caller, so the shared secret is the check when one is
 * configured. The Supabase runtime has no platform secrets page behind it, so a
 * build may run without a webhook secret; those callbacks still have to be for a
 * build that is compiling and point at this repository's release for that very
 * build id.
 */
/** Constant-time compare, so a wrong secret cannot be guessed one character at a time. */
function sameSecret(provided: string, expected: string) {
  if (provided.length !== expected.length) return false;
  let diff = 0;
  for (let index = 0; index < provided.length; index += 1) {
    diff |= provided.charCodeAt(index) ^ expected.charCodeAt(index);
  }
  return diff === 0;
}

function authorize(req, body, config) {
  const expected = String(config.webhookSecret || '').trim();
  const provided = String(
    body.secret || req.headers.get('x-webhook-secret') || new URL(req.url).searchParams.get('secret') || ''
  ).trim();
  if (!expected) return { ok: true, verified: false };
  if (!sameSecret(provided, expected)) {
    return { ok: false, response: Response.json({ error: 'Invalid webhook secret.' }, { status: 401 }) };
  }
  return { ok: true, verified: true };
}

/** The artifact has to be this build's own release asset in the compiler repo. */
function releaseArtifact(config, buildId, artifactUrl) {
  if (!artifactUrl) return false;
  const prefix = `https://github.com/${config.owner}/${config.repo}/releases/download/build-${buildId}/`;
  return String(artifactUrl).startsWith(prefix);
}

/** Desktop builds tag their releases per platform, so only the repository is checked. */
function repoReleaseArtifact(config, artifactUrl) {
  if (!artifactUrl) return false;
  return String(artifactUrl).startsWith(`https://github.com/${config.owner}/${config.repo}/releases/download/`);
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
    const config = await getGithubConfig();
    const auth = authorize(req, body, config);
    if (!auth.ok) return auth.response;

    const buildId = body.build_id;
    if (!buildId) return Response.json({ error: 'build_id is required.' }, { status: 400 });

    const base44 = createServiceClient();
    const build = await base44.asServiceRole.entities.Build.get(buildId).catch((error) =>
      error.status === 404 ? null : Promise.reject(error)
    );
    if (!build) return Response.json({ error: 'Build not found.' }, { status: 404 });

    const artifact = readArtifact(body);
    if (artifact.error) return artifact.error;

    if (!auth.verified) {
      const trusted =
        RUNNING.has(String(build.status)) &&
        (artifact.succeeded ? releaseArtifact(config, build.id, artifact.artifactUrl) : true);
      if (!trusted) {
        return Response.json({ error: 'This callback does not belong to a running build.' }, { status: 401 });
      }
    }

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
    const config = await getGithubConfig();
    const auth = authorize(req, body, config);
    if (!auth.ok) return auth.response;

    const buildId = body.build_id;
    if (!buildId) return Response.json({ error: 'build_id is required.' }, { status: 400 });

    const base44 = createServiceClient();
    const record = await base44.asServiceRole.entities.DesktopBuild.get(buildId).catch((error) =>
      error.status === 404 ? null : Promise.reject(error)
    );
    if (!record) return Response.json({ error: 'Desktop build not found.' }, { status: 404 });

    if (body.platform && body.platform !== record.platform) {
      return Response.json({ error: 'This callback belongs to a different operating system.' }, { status: 400 });
    }

    const artifact = readArtifact(body);
    if (artifact.error) return artifact.error;

    if (!auth.verified) {
      const trusted =
        RUNNING.has(String(record.status)) &&
        (artifact.succeeded ? repoReleaseArtifact(config, artifact.artifactUrl) : true);
      if (!trusted) {
        return Response.json({ error: 'This callback does not belong to a running build.' }, { status: 401 });
      }
    }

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
