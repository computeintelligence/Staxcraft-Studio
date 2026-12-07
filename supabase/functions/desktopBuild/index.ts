import { serve } from '../_shared/serve.ts';

import { createClientFromRequest } from '../_shared/supabaseShim.ts';
import { DESKTOP_WEBHOOK_URL, getGithubConfig, githubFailure } from '../_shared/githubConfig.ts';
import { DESKTOP_PLATFORMS, syncDesktopWorkflow } from '../_shared/desktopWorkflow.ts';
import { watermarkForUser } from '../_shared/watermark.ts';
import { normalizePermissions, permissionsFor } from '../_shared/permissions.ts';

const URL_RE = /^https?:\/\/(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}(?::\d{2,5})?(?:[/?#]\S*)?$/i;
const NAME_RE = /^[\w .&()'+-]{2,60}$/;
const IMAGE_URL_RE = /^https:\/\/\S{8,600}$/i;

/** Uploaded artwork, kept only when it is a plain https image link. */
function artworkUrl(value) {
  const url = String(value || '').trim();
  return IMAGE_URL_RE.test(url) ? url : '';
}

const GH_HEADERS = {
  Accept: 'application/vnd.github+json',
  'X-GitHub-Api-Version': '2022-11-28',
  'Content-Type': 'application/json',
  'User-Agent': 'MyApps-Converter',
};

function fail(message, status = 400) {
  return Response.json({ error: message }, { status });
}

async function handler(req) {
  try {
    const base44 = await createClientFromRequest(req);
    const user = await base44.auth
      .me()
      .catch((error) => (error.status === 401 ? null : Promise.reject(error)));
    if (!user) return fail('Please sign in to compile a desktop app.', 401);
    // The Free plan carries the badge; a paid plan on the account removes it.
    const watermark = watermarkForUser(user);

    const body = await req.json().catch(() => ({}));
    const appName = String(body.app_name || '').trim().replace(/\s+/g, ' ');
    const targetUrl = String(body.target_url || '').trim();
    const platforms = [...new Set(Array.isArray(body.platforms) ? body.platforms : [])].filter((platform) =>
      DESKTOP_PLATFORMS.includes(platform)
    );

    if (!NAME_RE.test(appName)) return fail('Give your desktop app a name of 2 to 60 characters.');
    if (!URL_RE.test(targetUrl)) return fail('Enter the full website address, starting with https://');
    if (platforms.length === 0) return fail('Choose at least one operating system.');

    const logoUrl = artworkUrl(body.logo_url);
    const splashUrl = artworkUrl(body.splash_screen_url);
    // Capabilities this app asks for; a desktop shell can only grant notifications.
    const permissions = normalizePermissions(body.permissions);

    const records = await base44.entities.DesktopBuild.bulkCreate(
      platforms.map((platform) => ({
        app_name: appName,
        target_url: targetUrl,
        platform,
        logo_url: logoUrl,
        splash_screen_url: splashUrl,
        permissions,
        status: 'queued',
      }))
    );

    const github = await getGithubConfig();
    if (!github.configured) {
      const message =
        `The desktop compiler is not connected yet. Missing ${github.missing.join(', ')} - connect your GitHub account in Settings, or add them on the Secrets page.`;
      await base44.entities.DesktopBuild.updateMany(
        { id: { $in: records.map((record) => record.id) } },
        { $set: { status: 'failed', message } }
      );
      return Response.json({
        builds: records.map((record) => ({ ...record, status: 'failed', message })),
        setup_required: true,
        error: message,
      });
    }

    // A missing workflow means the dispatch would have no runner to answer it.
    await syncDesktopWorkflow(github).catch(() => null);

    const results = [];
    for (const record of records) {
      const releaseTag = `desktop-${record.id}`;
      try {
        const response = await fetch(`https://api.github.com/repos/${github.owner}/${github.repo}/dispatches`, {
          method: 'POST',
          signal: AbortSignal.timeout(15000),
          headers: { ...GH_HEADERS, Authorization: `Bearer ${github.token}` },
          body: JSON.stringify({
            event_type: 'build_desktop_app',
            client_payload: {
              app_name: appName,
              target_url: targetUrl,
              platform: record.platform,
              build_id: record.id,
              release_tag: releaseTag,
              callback_url: DESKTOP_WEBHOOK_URL,
              app_config: {
                app_name: appName,
                platform: record.platform,
                logo_url: logoUrl,
                splash_screen_url: splashUrl,
                permissions: permissionsFor(record.platform, permissions),
                watermark,
              },
            },
          }),
        });
        if (!response.ok) {
          const text = await response.text().catch(() => '');
          throw new Error(githubFailure(response.status, text, github.owner, github.repo));
        }
        const updated = await base44.entities.DesktopBuild.update(record.id, {
          status: 'building',
          release_tag: releaseTag,
          message: 'Packaging your installer',
        });
        results.push({ id: updated.id, platform: updated.platform, status: updated.status });
      } catch (error) {
        const message = String(error?.message || 'Dispatching the compiler failed.').slice(0, 600);
        const failed = await base44.entities.DesktopBuild.update(record.id, {
          status: 'failed',
          release_tag: releaseTag,
          message,
        });
        results.push({ id: failed.id, platform: failed.platform, status: failed.status, error: message });
      }
    }

    const started = results.filter((result) => result.status === 'building');
    if (started.length === 0) {
      return Response.json({
        builds: results,
        error: results[0]?.error || 'The compilers could not be started.',
      });
    }
    return Response.json({ builds: results });
  } catch (error) {
    return fail(error.message || 'The desktop build could not be started.', 500);
  }
}
serve(handler);
