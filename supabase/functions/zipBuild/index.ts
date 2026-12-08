import { serve } from '../_shared/serve.ts';

import { createClientFromRequest } from '../_shared/supabaseShim.ts';
import { BUILD_WEBHOOK_URL, DESKTOP_WEBHOOK_URL, getGithubConfig, githubFailure } from '../_shared/githubConfig.ts';
import { DESKTOP_PLATFORMS, syncDesktopWorkflow } from '../_shared/desktopWorkflow.ts';
import { syncRepoWorkflow } from '../_shared/workflowTemplate.ts';
import { refreshProjectBuildState } from '../_shared/projectBuildState.ts';
import { STAGE_NAMES } from '../_shared/buildStages.ts';
import { bumpVersion, versionOf } from '../_shared/versions.ts';
import { normalizeSiteUrl } from '../_shared/siteOrigin.ts';
import { normalizeAnonKey, normalizeSupabaseUrl, supabaseIssue } from '../_shared/supabaseConfig.ts';
import { sealCredential } from '../_shared/credentialVault.ts';
import { watermarkForUser } from '../_shared/watermark.ts';
import { normalizePermissions, permissionsFor } from '../_shared/permissions.ts';
import { normalizeNavItems } from '../_shared/navItems.ts';
import { refreshSourceArchiveUrl } from '../_shared/sourceArchive.ts';

const NAME_RE = /^[\w .&()'+-]{2,60}$/;
const ZIP_URL_RE = /^https:\/\/\S+\.zip(\?\S*)?$/i;
/** Folder and repository sources arrive as short-lived signed links, so no .zip suffix. */
const SOURCE_URL_RE = /^https:\/\/\S{10,1800}$/i;
const IMAGE_URL_RE = /^https:\/\/\S{8,600}$/i;
const PHONE_PLATFORMS = ['android', 'ios'];
const TV_PLATFORMS = ['android_tv'];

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

function log(stage, status, message) {
  return { stage, name: STAGE_NAMES[stage], status, message, at: new Date().toISOString() };
}

async function dispatch(github, eventType, clientPayload) {
  const response = await fetch(`https://api.github.com/repos/${github.owner}/${github.repo}/dispatches`, {
    method: 'POST',
    signal: AbortSignal.timeout(15000),
    headers: { ...GH_HEADERS, Authorization: `Bearer ${github.token}` },
    body: JSON.stringify({ event_type: eventType, client_payload: clientPayload }),
  });
  if (response.ok) return '';
  const text = await response.text().catch(() => '');
  return githubFailure(response.status, text, github.owner, github.repo);
}

async function handler(req) {
  try {
    const base44 = await createClientFromRequest(req);
    const user = await base44.auth
      .me()
      .catch((error) => (error.status === 401 ? null : Promise.reject(error)));
    if (!user) return fail('Please sign in to compile a codebase.', 401);
    // The Free plan carries the badge; a paid plan on the account removes it.
    const watermark = watermarkForUser(user);

    const body = await req.json().catch(() => ({}));
    const appName = String(body.app_name || '').trim().replace(/\s+/g, ' ');
    let zipUrl = String(body.zip_url || '').trim();
    // Optional: the live site the compiled app calls for API requests and sign-in.
    const websiteUrlRaw = String(body.website_url || '').trim();
    const websiteUrl = normalizeSiteUrl(websiteUrlRaw);
    const logoUrl = artworkUrl(body.logo_url);
    const splashUrl = artworkUrl(body.splash_screen_url);
    // Desktop and TV builds get artwork shaped for their own screens.
    const desktopSplashUrl = artworkUrl(body.desktop_splash_screen_url);
    const tvSplashUrl = artworkUrl(body.tv_splash_screen_url);
    // Optional sync service the bundled app replays queued changes to.
    const syncEndpointRaw = String(body.sync_endpoint || '').trim();
    const syncEndpoint = /^https:\/\/\S{8,500}$/i.test(syncEndpointRaw) ? syncEndpointRaw : '';
    // Optional Supabase connection the compiled app uses instead of a local server.
    const supabaseUrlInput = String(body.supabase_url || '').trim();
    const supabaseKeyInput = String(body.supabase_anon_key || '').trim();
    const supabaseProblem = supabaseIssue(supabaseUrlInput, supabaseKeyInput);
    if (supabaseProblem) return fail(supabaseProblem);
    const supabaseUrl = normalizeSupabaseUrl(supabaseUrlInput);
    const supabaseAnonKey = normalizeAnonKey(supabaseKeyInput);
    const themeColor = /^#[0-9a-f]{6}$/i.test(String(body.theme_color || '')) ? String(body.theme_color) : '#4F46E5';
    // Capabilities this app asks for, kept per app and trimmed per platform.
    const permissions = normalizePermissions(body.permissions);
    // Bottom tabs the app shows, each one opening a route inside the app.
    const navItems = normalizeNavItems(body.nav_items);
    // Android TV is its own target, recorded next to the phone builds it sits beside.
    const mobilePlatforms = [
      ...new Set([
        ...(Array.isArray(body.mobile_platforms) ? body.mobile_platforms : []).filter((platform) =>
          PHONE_PLATFORMS.includes(platform)
        ),
        ...(Array.isArray(body.tv_platforms) ? body.tv_platforms : []).filter((platform) =>
          TV_PLATFORMS.includes(platform)
        ),
      ]),
    ];
    const desktopPlatforms = [...new Set(Array.isArray(body.desktop_platforms) ? body.desktop_platforms : [])].filter(
      (platform) => DESKTOP_PLATFORMS.includes(platform)
    );

    const sourceKind = ['zip', 'companion', 'folder', 'github'].includes(String(body.source_kind))
      ? String(body.source_kind)
      : 'zip';
    // Folder packs and repository archives arrive as storage links without a .zip suffix.
    const signedSource = sourceKind === 'folder' || sourceKind === 'github';

    if (!NAME_RE.test(appName)) return fail('Give your app a name of 2 to 60 characters.');
    if (websiteUrlRaw && !websiteUrl) {
      return fail('The Original Site URL must be a full https address, for example https://smartbooks.com.');
    }
    if (signedSource) {
      if (!SOURCE_URL_RE.test(zipUrl)) return fail('Re-add your project — the download link was not valid.');
    } else if (!ZIP_URL_RE.test(zipUrl)) {
      return fail('Upload a .zip archive of your built site before compiling.');
    }
    if (mobilePlatforms.length === 0 && desktopPlatforms.length === 0) {
      return fail('Choose at least one platform to compile.');
    }

    // Uploaded archives live behind a signed link that expires; re-sign it so
    // the runner never downloads a dead URL, and store the usable link.
    zipUrl = await refreshSourceArchiveUrl(zipUrl);

    const slug = appName.toLowerCase().replace(/[^a-z0-9]+/g, '') || 'app';
    const packageName = `com.myapps.${slug}`;
    // Recompiling the same app keeps one package id, so the new build has to
    // carry a higher version or the device refuses to install it over the copy
    // already there. The previous compile is the newest project with that id.
    const previous = await base44.entities.Project
      .filter({ package_name: packageName }, { limit: 1, sort: '-created_date' })
      .catch(() => ({ items: [] }));
    const version = previous.items?.length ? bumpVersion(versionOf(previous.items[0])) : { name: '1.0.0', code: 1 };

    // The key is kept sealed at rest; only the runner dispatch carries it.
    const sealedSupabaseKey = supabaseAnonKey ? await sealCredential(supabaseAnonKey).catch(() => '') : '';
    if (supabaseAnonKey && !sealedSupabaseKey) {
      return fail(
        'The Supabase key could not be stored securely. Add BUILD_WEBHOOK_SECRET on the Secrets page, then try again.',
        500
      );
    }

    const project = await base44.entities.Project.create({
      app_name: appName,
      website_url: websiteUrl,
      package_name: packageName,
      theme_color: themeColor,
      logo_url: logoUrl,
      splash_screen_url: splashUrl,
      desktop_splash_screen_url: desktopSplashUrl,
      tv_splash_screen_url: tvSplashUrl,
      source_type: 'zip_codebase',
      source_zip_url: zipUrl,
      execution_mode: 'offline_local_bundle',
      sync_endpoint: syncEndpoint,
      supabase_url: supabaseUrl,
      supabase_anon_key: sealedSupabaseKey,
      platforms: mobilePlatforms,
      permissions,
      nav_items: navItems,
      version_name: version.name,
      version_code: version.code,
      mobile_build_status: mobilePlatforms.length ? 'building' : 'idle',
      desktop_build_status: desktopPlatforms.length ? 'building' : 'idle',
      build_artifacts: {},
    });

    const mobileRecords = mobilePlatforms.length
      ? await base44.entities.Build.bulkCreate(
          mobilePlatforms.map((platform) => ({
            project_id: project.id,
            app_name: appName,
            platform,
            version_name: version.name,
            version_code: version.code,
            status: 'queued',
            build_logs: [
              log(
                0,
                'running',
                platform === 'android_tv'
                  ? 'Codebase archive received - bundling the files into an Android TV app'
                  : 'Codebase archive received - bundling the files into the app'
              ),
            ],
          }))
        )
      : [];

    const desktopRecords = desktopPlatforms.length
      ? await base44.entities.DesktopBuild.bulkCreate(
          desktopPlatforms.map((platform) => ({
            app_name: appName,
            target_url: websiteUrl,
            platform,
            build_type: 'zip',
            source_zip_url: zipUrl,
            project_id: project.id,
            logo_url: logoUrl,
            splash_screen_url: desktopSplashUrl || splashUrl,
            permissions,
            status: 'queued',
          }))
        )
      : [];

    const github = await getGithubConfig();
    if (!github.configured) {
      const message =
        `The compiler is not connected yet. Missing ${github.missing.join(', ')} - connect your GitHub account in Settings, or add them on the Secrets page.`;
      await Promise.all([
        mobileRecords.length
          ? base44.entities.Build.updateMany(
              { id: { $in: mobileRecords.map((record) => record.id) } },
              { $set: { status: 'failed' } }
            )
          : null,
        desktopRecords.length
          ? base44.entities.DesktopBuild.updateMany(
              { id: { $in: desktopRecords.map((record) => record.id) } },
              { $set: { status: 'failed', message } }
            )
          : null,
      ]);
      await refreshProjectBuildState(base44, project.id).catch(() => null);
      return Response.json({ project_id: project.id, builds: [], setup_required: true, error: message });
    }

    // Serialize writes to the same repository; never dispatch a stale wrapper.
    const mobileWorkflow = mobileRecords.length
      ? await syncRepoWorkflow(github).catch((error) => ({ ok: false, error: error.message }))
      : { ok: true };
    const desktopWorkflow = desktopRecords.length
      ? await syncDesktopWorkflow(github).catch((error) => ({ ok: false, error: error.message }))
      : { ok: true };

    const results = [];

    for (const record of mobileRecords) {
      const error = !mobileWorkflow.ok ? `Wrapper update failed: ${mobileWorkflow.error}` : await dispatch(github, 'myapps-build', {
        build_type: 'zip',
        zip_url: zipUrl,
        app_name: appName,
        website_url: websiteUrl,
        platform: record.platform,
        build_id: record.id,
        callback_url: BUILD_WEBHOOK_URL,
        supabase_url: supabaseUrl,
        supabase_anon_key: supabaseAnonKey,
        app_config: {
          app_name: appName,
          platform: record.platform,
          execution_mode: 'offline_local_bundle',
          version_name: version.name,
          version_code: version.code,
          package_name: project.package_name,
          theme_color: themeColor,
          // A phone app draws the configured tabs; Android TV navigates with its remote.
          nav_items: record.platform === 'android_tv' ? [] : navItems,
          logo_url: logoUrl,
          splash_screen_url:
            record.platform === 'android_tv' ? tvSplashUrl || splashUrl : splashUrl,
          sync_endpoint: syncEndpoint,
          site_url: websiteUrl,
          permissions: permissionsFor(record.platform, permissions),
          watermark,
        },
      }).catch((thrown) => String(thrown?.message || 'Could not reach GitHub.'));

      if (error) {
        const failedRecord = await base44.entities.Build.update(record.id, {
          status: 'failed',
          build_logs: [log(0, 'failed', error)],
        });
        results.push({ kind: 'mobile', id: failedRecord.id, platform: failedRecord.platform, status: 'failed', error });
      } else {
        const building = await base44.entities.Build.update(record.id, {
          status: 'building',
          build_logs: [
            log(0, 'success', 'Codebase archive received'),
            log(
              1,
              'running',
              record.platform === 'android_tv'
                ? 'Runner is bundling assets and adding the TV launcher, banner and remote navigation'
                : 'Runner is bundling assets and verifying the embedded local web origin'
            ),
          ],
        });
        results.push({ kind: 'mobile', id: building.id, platform: building.platform, status: 'building' });
      }
    }

    for (const record of desktopRecords) {
      const releaseTag = `desktop-${record.id}`;
      const error = !desktopWorkflow.ok ? `Wrapper update failed: ${desktopWorkflow.error}` : await dispatch(github, 'build_desktop_app', {
        build_type: 'zip',
        zip_url: zipUrl,
        app_name: appName,
        platform: record.platform,
        build_id: record.id,
        release_tag: releaseTag,
        callback_url: DESKTOP_WEBHOOK_URL,
        supabase_url: supabaseUrl,
        supabase_anon_key: supabaseAnonKey,
        app_config: {
          app_name: appName,
          platform: record.platform,
          logo_url: logoUrl,
          splash_screen_url: desktopSplashUrl || splashUrl,
          theme_color: themeColor,
          site_url: websiteUrl,
          permissions: permissionsFor(record.platform, permissions),
          watermark,
        },
      }).catch((thrown) => String(thrown?.message || 'Could not reach GitHub.'));

      if (error) {
        const failedRecord = await base44.entities.DesktopBuild.update(record.id, {
          status: 'failed',
          release_tag: releaseTag,
          message: error.slice(0, 600),
        });
        results.push({ kind: 'desktop', id: failedRecord.id, platform: failedRecord.platform, status: 'failed', error });
      } else {
        const building = await base44.entities.DesktopBuild.update(record.id, {
          status: 'building',
          release_tag: releaseTag,
          message: 'Runner is bundling assets and checking local-origin rendering and SPA refresh',
        });
        results.push({ kind: 'desktop', id: building.id, platform: building.platform, status: 'building' });
      }
    }

    await refreshProjectBuildState(base44, project.id).catch(() => null);

    const started = results.filter((result) => result.status === 'building');
    if (started.length === 0) {
      return Response.json({
        project_id: project.id,
        builds: results,
        error: results[0]?.error || 'The compilers could not be started.',
      });
    }

    return Response.json({ project_id: project.id, builds: results });
  } catch (error) {
    return fail(error.message || 'The codebase build could not be started.', 500);
  }
}
serve(handler);
