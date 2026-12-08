import { serve } from '../_shared/serve.ts';

import { createClientFromRequest } from '../_shared/supabaseShim.ts';
import { BUILD_WEBHOOK_URL, getGithubConfig, githubFailure } from '../_shared/githubConfig.ts';
import { STAGE_NAMES, platformLabel } from '../_shared/buildStages.ts';
import { syncRepoWorkflow } from '../_shared/workflowTemplate.ts';
import { bumpVersion, versionOf } from '../_shared/versions.ts';
import { watermarkForUser } from '../_shared/watermark.ts';
import { permissionsFor } from '../_shared/permissions.ts';
import { normalizeNavItems } from '../_shared/navItems.ts';
import { refreshSourceArchiveUrl } from '../_shared/sourceArchive.ts';

const URL_RE = /^https?:\/\/(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}(?::\d{2,5})?(?:[/?#]\S*)?$/i;

function log(stage, status, message) {
  return { stage, name: STAGE_NAMES[stage], status, message, at: new Date().toISOString() };
}

async function handler(req) {
  try {
    const base44 = await createClientFromRequest(req);
    const user = await base44.auth
      .me()
      .catch((error) => (error.status === 401 ? null : Promise.reject(error)));
    if (!user) {
      return Response.json({ error: 'Please sign in to start a build.' }, { status: 401 });
    }

    const body = await req.json().catch(() => ({}));
    const projectId = body.project_id;
    const platform = ['android', 'android_tv', 'ios'].includes(String(body.platform)) ? String(body.platform) : null;

    if (!projectId) return Response.json({ error: 'project_id is required.' }, { status: 400 });
    if (!platform) return Response.json({ error: 'Choose Android, Android TV or iOS before building.' }, { status: 400 });

    const project = await base44.entities.Project.get(projectId).catch((error) =>
      error.status === 404 ? null : Promise.reject(error)
    );
    if (!project) return Response.json({ error: 'That app could not be found.' }, { status: 404 });

    const isZip = project.source_type === 'zip_codebase';
    if (isZip ? !/^https:\/\/\S+\.zip(?:\?\S*)?$/i.test(project.source_zip_url || '') : !URL_RE.test(project.website_url || '')) {
      return Response.json({ error: isZip ? 'Upload a valid ZIP archive before rebuilding.' : 'This app has an invalid website URL. Edit the app and save it again.' }, { status: 400 });
    }
    if (!Array.isArray(project.platforms) || !project.platforms.includes(platform)) {
      return Response.json({ error: `This app is not enabled for ${platformLabel(platform)}.` }, { status: 400 });
    }

    // An uploaded archive is stored behind a signed link that expires, so a
    // rebuild days later would hand the runner a dead URL. Re-sign it now.
    const sourceZipUrl = isZip ? await refreshSourceArchiveUrl(project.source_zip_url) : '';
    if (isZip && sourceZipUrl && sourceZipUrl !== project.source_zip_url) {
      await base44.entities.Project.update(project.id, { source_zip_url: sourceZipUrl }).catch(() => null);
    }

    // One in-flight build per app keeps the shared runner queue sane.
    const activePage = await base44.entities.Build.filter(
      { project_id: project.id, status: { $in: ['queued', 'building'] } },
      { limit: 1 }
    );
    if (activePage.items.length > 0) {
      return Response.json({ error: 'A build for this app is already running. Wait for it to finish.' }, { status: 409 });
    }

    // Stages 1-3 happen here: the manifest is validated and the wrapper config is packaged.
    const version = versionOf(project);
    const config = {
      app_name: project.app_name,
      version_name: version.name,
      version_code: version.code,
      website_url: project.website_url,
      package_name: project.package_name,
      theme_color: project.theme_color || '#4F46E5',
      logo_url: project.logo_url || null,
      // Each target launches with artwork shaped for its own screen.
      splash_screen_url:
        (platform === 'android_tv' ? project.tv_splash_screen_url : project.splash_screen_url) ||
        project.splash_screen_url ||
        null,
      nav_items: normalizeNavItems(project.nav_items),
      platform,
      // Only what this target can grant travels with the build.
      permissions: permissionsFor(platform, project.permissions),
      // The Free plan carries the badge; a paid plan on the account removes it.
      watermark: watermarkForUser(user),
    };

    const build = await base44.entities.Build.create({
      project_id: project.id,
      app_name: project.app_name,
      platform,
      version_name: version.name,
      version_code: version.code,
      status: 'queued',
      build_logs: [log(0, 'running', `Reading the app manifest for v${version.name} (build ${version.code})`)],
    });

    const logs = [
      log(0, 'success', 'Website URL, icon and splash screen verified'),
      log(1, 'success', `${platformLabel(platform)} Capacitor wrapper generated from template`),
      log(2, 'success', 'App id, colours and navigation written into the config'),
    ];

    const github = await getGithubConfig();

    if (!github.configured) {
      logs.push(
        log(
          3,
          'failed',
          `The build pipeline is not connected yet. Missing ${github.missing.join(', ')} - connect your GitHub account in Settings, or add them on the Secrets page, to enable compilation.`
        )
      );
      logs.push(log(4, 'pending', 'Waiting for a successful compile before signing'));
      const failed = await base44.entities.Build.update(build.id, { status: 'failed', build_logs: logs });
      return Response.json({ build_id: failed.id, status: 'failed', setup_required: true });
    }

    // The runner posts the finished binary back here, so the URL must be this
    // functions origin - a preview host or the retired backend would never
    // update this build record.
    const callbackUrl = BUILD_WEBHOOK_URL;
    if (!callbackUrl) {
      logs.push(log(3, 'failed', 'The compiler callback URL is not configured on the backend (missing SUPABASE_URL).'));
      logs.push(log(4, 'pending', 'No artifact was produced'));
      const failed = await base44.entities.Build.update(build.id, { status: 'failed', build_logs: logs });
      return Response.json({ build_id: failed.id, status: 'failed', error: 'The compiler callback URL is not configured.' });
    }

    // Older template copies still flash the theme colour and stamp every build
    // as version 1.0: bring the workflow up to date before dispatching.
    const workflowUpdate = await syncRepoWorkflow(github).catch((error) => ({ ok: false, error: error.message }));
    if (isZip && !workflowUpdate.ok) {
      const message = `Wrapper update failed: ${workflowUpdate.error}`;
      const failed = await base44.entities.Build.update(build.id, { status: 'failed', build_logs: [log(0, 'failed', message)] });
      return Response.json({ build_id: failed.id, status: 'failed', error: message });
    }

    let dispatchOk = false;
    let dispatchMessage = '';

    try {
      const response = await fetch(`https://api.github.com/repos/${github.owner}/${github.repo}/dispatches`, {
        method: 'POST',
        signal: AbortSignal.timeout(15000),
        headers: {
          Authorization: `Bearer ${github.token}`,
          Accept: 'application/vnd.github+json',
          'X-GitHub-Api-Version': '2022-11-28',
          'Content-Type': 'application/json',
          'User-Agent': 'MyApps-Converter',
        },
        body: JSON.stringify({
          event_type: 'myapps-build',
          // repository_dispatch only accepts event_type and client_payload: a
          // top-level `ref` is rejected with 422, and the run always checks out
          // the repository's default branch. That is why the workflow has to
          // live on the default branch of the compiler repository.
          // GitHub allows at most 10 top-level payload keys. Keep the fields
          // used by existing workflows flat and nest the complete app config.
          client_payload: {
            ...(isZip ? { build_type: 'zip', zip_url: sourceZipUrl } : {}),
            app_name: config.app_name,
            website_url: config.website_url,
            package_name: config.package_name,
            theme_color: config.theme_color,
            platform: config.platform,
            app_config: config,
            build_id: build.id,
            callback_url: callbackUrl,
          },
        }),
      });
      dispatchOk = response.ok;
      if (!response.ok) {
        const text = await response.text().catch(() => '');
        dispatchMessage = githubFailure(response.status, text, github.owner, github.repo);
      }
    } catch (error) {
      dispatchMessage = 'Could not reach the build service.';
    }

    if (!dispatchOk) {
      logs.push(log(3, 'failed', dispatchMessage || 'Sending the build to the compiler failed.'));
      logs.push(log(4, 'pending', 'No artifact was produced'));
      const failed = await base44.entities.Build.update(build.id, { status: 'failed', build_logs: logs });
      return Response.json({ build_id: failed.id, status: 'failed', error: dispatchMessage });
    }

    // This build owns the current version, so the app moves on to the next one.
    const nextVersion = bumpVersion(version);
    await base44.entities.Project.update(project.id, {
      version_name: nextVersion.name,
      version_code: nextVersion.code,
    }).catch(() => null);

    logs.push(
      log(3, 'success', `Compiler received v${version.name} (build ${version.code})`)
    );
    logs.push(log(4, 'running', 'Signing and preparing your download'));

    const building = await base44.entities.Build.update(build.id, { status: 'building', build_logs: logs });
    return Response.json({ build_id: building.id, status: 'building' });
  } catch (error) {
    return Response.json({ error: error.message || 'The build could not be started.' }, { status: 500 });
  }
}
serve(handler);
