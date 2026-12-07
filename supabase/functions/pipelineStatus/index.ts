import { serve } from '../_shared/serve.ts';

import { createClientFromRequest } from '../_shared/supabaseShim.ts';
import { BUILD_WEBHOOK_URL, getGithubConfig } from '../_shared/githubConfig.ts';
import { syncDesktopWorkflow } from '../_shared/desktopWorkflow.ts';
import { IOS_SIGNING_SECRET_NAMES, iosSigningPresent } from '../_shared/iosSigning.ts';
import {
  WORKFLOW_PATH,
  backgroundLines,
  ensureBuildSteps,
  listWorkflows,
  readWorkflow,
  signingStepPresent,
  syncRepoWorkflow,
  versionStepPresent,
} from '../_shared/workflowTemplate.ts';

function stepsReady(text: string) {
  return versionStepPresent(text) && signingStepPresent(text);
}

/** Encrypted secret names the runner will read; GitHub hides this from non-admins. */
async function listSecretNames(config): Promise<string[] | null> {
  try {
    const res = await fetch(`https://api.github.com/repos/${config.owner}/${config.repo}/actions/secrets?per_page=100`, {
      signal: AbortSignal.timeout(8000),
      headers: {
        Authorization: `Bearer ${config.token}`,
        Accept: 'application/vnd.github+json',
        'X-GitHub-Api-Version': '2022-11-28',
        'User-Agent': 'MyApps-Converter',
      },
    });
    if (!res.ok) return null;
    const data = await res.json().catch(() => ({}));
    if (!Array.isArray(data.secrets)) return null;
    return data.secrets.map((secret) => secret.name);
  } catch {
    return null;
  }
}

async function handler(req) {
  try {
    const base44 = await createClientFromRequest(req);
    const user = await base44.auth
      .me()
      .catch((error) => (error.status === 401 ? null : Promise.reject(error)));
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const config = await getGithubConfig();
    const body = await req.json().catch(() => ({}));
    if (body.template_seed !== undefined && (typeof body.template_seed !== 'string' || body.template_seed.length > 40000)) {
      return Response.json({ error: 'The workflow template must be text under 40,000 characters.' }, { status: 400 });
    }
    // Render the same managed ZIP steps for the setup page; never write this caller-supplied seed to GitHub.
    const template = body.template_seed ? ensureBuildSteps(body.template_seed).text : undefined;
    let localOriginReady = false;
    let repoAccessible = false;
    let repoPermissions: Record<string, boolean> | null = null;
    let repoFullName = config.owner && config.repo ? `${config.owner}/${config.repo}` : '';

    // Which workflow the runner actually uses, and what colour it paints natively.
    let workflow: {
      path: string;
      present: boolean;
      backgrounds: string[];
      available: string[];
      error: string;
      versioned: boolean;
      signed: boolean;
    } = { path: WORKFLOW_PATH, present: false, backgrounds: [], available: [], error: '', versioned: false, signed: false };

    if (config.configured) {
      try {
        const listed = await listWorkflows(config);
        if (listed.ok) {
          const buildWorkflow = listed.items.find((item) => item.path === WORKFLOW_PATH) || listed.items[0];
          workflow.available = listed.items.map((item) => item.path);
          if (buildWorkflow) workflow.path = buildWorkflow.path;
        }
        const file = await readWorkflow(config, workflow.path);
        if (file.present) {
          workflow.present = true;
          workflow.backgrounds = backgroundLines(file.text);
          workflow.versioned = stepsReady(file.text);
          workflow.signed = iosSigningPresent(file.text);
          localOriginReady = file.text.includes('MYAPPS_LOCAL_ORIGIN_VERIFIED') && file.text.includes('Verify the local bundle server');
        }
      } catch (error) {
        workflow.error = error.message || 'Could not read the workflow file.';
      }
    }

    // Backgrounds and version stamping are repaired on request and before every build.
    let patched = { ok: true, changes: 0, error: '' };
    if (body.install === true && config.configured && workflow.present) {
      patched = await syncRepoWorkflow(config, workflow.path).catch((error) => ({
        ok: false,
        changes: 0,
        error: error.message,
      }));
      const desktop = await syncDesktopWorkflow(config).catch((error) => ({ ok: false, changed: false, error: error.message }));
      if (!desktop.ok) patched.error = [patched.error, desktop.error].filter(Boolean).join(' ');
      if (desktop.changed) patched.changes += 1;
      if (patched.ok && patched.changes > 0) {
        const reread = await readWorkflow(config, workflow.path).catch(() => null);
        if (reread?.present) {
          workflow.backgrounds = backgroundLines(reread.text);
          workflow.versioned = stepsReady(reread.text);
          workflow.signed = iosSigningPresent(reread.text);
          localOriginReady = reread.text.includes('MYAPPS_LOCAL_ORIGIN_VERIFIED') && reread.text.includes('Verify the local bundle server');
        }
      }
    }

    if (config.configured) {
      try {
        const res = await fetch(`https://api.github.com/repos/${config.owner}/${config.repo}`, {
          signal: AbortSignal.timeout(8000),
          headers: {
            Authorization: `Bearer ${config.token}`,
            Accept: 'application/vnd.github+json',
            'X-GitHub-Api-Version': '2022-11-28',
            'User-Agent': 'MyApps-Converter',
          },
        });
        repoAccessible = res.ok;
        if (res.ok) {
          const data = await res.json().catch(() => ({}));
          repoFullName = data.full_name || repoFullName;
          repoPermissions = data.permissions || null;
        }
      } catch (error) {
        repoAccessible = false;
      }
    }

    const secretNames = config.configured ? await listSecretNames(config) : null;

    return Response.json({
      configured: config.configured,
      owner: config.owner,
      repo: config.repo,
      repo_full_name: repoFullName,
      repo_accessible: repoAccessible,
      // A token can read a repository and still not be allowed to dispatch:
      // repository dispatch needs Contents: write on the repository.
      repo_permissions: repoPermissions,
      can_dispatch: repoPermissions ? Boolean(repoPermissions.push) : false,
      token_set: Boolean(config.token),
      webhook_secret_set: Boolean(config.webhookSecret),
      webhook_url: BUILD_WEBHOOK_URL,
      workflow_path: workflow.path,
      workflow_present: workflow.present,
      workflow_backgrounds: workflow.backgrounds,
      workflow_files: workflow.available,
      workflow_error: workflow.error || '',
      workflow_versioned: workflow.versioned,
      workflow_local_origin: localOriginReady,
      workflow_ios_signed: workflow.signed,
      ios_signing_required: IOS_SIGNING_SECRET_NAMES,
      ios_signing_secrets: secretNames,
      ios_signing_missing: secretNames
        ? IOS_SIGNING_SECRET_NAMES.filter((name) => !secretNames.includes(name))
        : null,
      ...(template ? { workflow_template: template } : {}),
      workflow_patched: patched.changes,
      workflow_patch_error: patched.error || '',
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}
serve(handler);
