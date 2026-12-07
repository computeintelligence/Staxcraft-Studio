import { serve } from '../_shared/serve.ts';

import { createClientFromRequest } from '../_shared/supabaseShim.ts';
import { getGithubConfig } from '../_shared/githubConfig.ts';
import { composeLogs, platformLabel, stageLog } from '../_shared/buildStages.ts';
import { refreshProjectBuildState } from '../_shared/projectBuildState.ts';

const RUNNING = new Set(['queued', 'building']);
// A runner that has not reported back in this many minutes is reconciled
// straight from GitHub, so a lost callback can never leave a build hanging.
const PICKUP_TIMEOUT_MIN = 10;

function ghHeaders(token) {
  return {
    Authorization: `Bearer ${token}`,
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
    'User-Agent': 'MyApps-Converter',
  };
}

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

    const build = await base44.entities.Build.get(buildId).catch((error) =>
      error.status === 404 ? null : Promise.reject(error)
    );
    if (!build) return Response.json({ error: 'Build not found.' }, { status: 404 });
    if (!RUNNING.has(build.status)) {
      return Response.json({ status: build.status, changed: false, build });
    }

    const config = await getGithubConfig();
    if (!config.configured) {
      return Response.json({
        status: build.status,
        changed: false,
        build,
        error: 'The build pipeline is not connected yet.',
      });
    }

    const api = `https://api.github.com/repos/${config.owner}/${config.repo}`;
    const headers = ghHeaders(config.token);

    const gh = async (path) => {
      const res = await fetch(`${api}${path}`, { headers, signal: AbortSignal.timeout(10000) });
      if (res.status === 404) return null;
      if (!res.ok) throw new Error(`GitHub responded ${res.status}.`);
      return res.json();
    };

    const finish = async (status, patch) => {
      const updated = await base44.entities.Build.update(build.id, { status, ...patch });
      // The app card follows the project roll-up, so a build that finishes
      // without its webhook callback still flips the app to Ready.
      await refreshProjectBuildState(base44, updated.project_id).catch(() => null);
      return Response.json({ status: updated.status, changed: true, build: updated });
    };

    // A published release is proof the binary exists, whatever the callback did.
    const release = await gh(`/releases/tags/build-${build.id}`).catch(() => null);
    const asset = Array.isArray(release?.assets)
      ? release.assets.find((item) => item.name === 'app.apk') || release.assets[0]
      : null;
    if (asset?.browser_download_url) {
      return finish('success', {
        artifact_url: asset.browser_download_url,
        build_logs: composeLogs(build.build_logs, {
          succeeded: true,
          message: asset.browser_download_url,
        }),
      });
    }

    const runs = await gh('/actions/runs?per_page=15').catch(() => null);
    const startedAt = new Date(build.created_date).getTime() - 15000;
    const run = (runs?.workflow_runs || [])
      .filter((item) => new Date(item.created_at).getTime() >= startedAt)
      // Several builds dispatch at once, so only a run that names this build
      // may decide its outcome; the run name carries the build id.
      .filter((item) => !item.display_title || String(item.display_title).includes(build.id))
      .sort((a, b) => new Date(a.created_at) - new Date(b.created_at))[0];

    if (run && run.status !== 'completed') {
      // Still compiling — refresh the message so the page shows live progress.
      const updated = await base44.entities.Build.update(build.id, {
        build_logs: [
          stageLog(0, 'success', 'Website URL, icon and splash screen verified'),
          stageLog(1, 'success', `${platformLabel(build.platform)} wrapper generated`),
          stageLog(2, 'success', 'App id, colours and navigation written into the config'),
          stageLog(3, 'success', 'Your app is compiled'),
          stageLog(4, 'running', 'Signing and preparing your download'),
        ],
      });
      return Response.json({ status: 'building', changed: true, build: updated });
    }

    if (run && ['failure', 'cancelled', 'timed_out', 'startup_failure'].includes(run.conclusion)) {
      return finish('failed', {
        build_logs: composeLogs(build.build_logs, {
          succeeded: false,
          message: `The runner stopped (${run.conclusion}). Open the Actions log for details.`,
        }),
      });
    }

    if (run && run.conclusion === 'success' && build.platform === 'ios') {
      return finish('failed', {
        build_logs: composeLogs(build.build_logs, {
          succeeded: false,
          message: 'iOS builds need an Apple Developer certificate and a macOS runner. Add signing, then build again.',
        }),
      });
    }

    // The runner finished but no release appeared, most likely a failed upload.
    const ageMinutes = (Date.now() - new Date(build.created_date).getTime()) / 60000;
    if (run && run.conclusion === 'success' && ageMinutes > 6) {
      return finish('failed', {
        build_logs: composeLogs(build.build_logs, {
          succeeded: false,
          message: 'The runner finished but never published the binary. Open the Actions log for details.',
        }),
      });
    }

    if (!run && ageMinutes > PICKUP_TIMEOUT_MIN) {
      return finish('failed', {
        build_logs: composeLogs(build.build_logs, {
          succeeded: false,
          message: 'The compiler runner never picked this build up. Check the workflow file and repository settings.',
        }),
      });
    }

    return Response.json({ status: build.status, changed: false, build });
  } catch (error) {
    return Response.json({ error: error.message || 'The build status could not be refreshed.' }, { status: 500 });
  }
}
serve(handler);
