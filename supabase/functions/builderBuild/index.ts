import { serve } from '../_shared/serve.ts';
import { createClientFromRequest, serviceSupabase } from '../_shared/supabaseShim.ts';
import { getGithubConfig } from '../_shared/githubConfig.ts';
import { BUILDER_TARGETS, dispatchBuilderBuild } from '../_shared/builderDispatch.ts';
import { buildOfflineZip } from '../_shared/builderBundle.ts';

const TARGETS = ['mobile', 'desktop'];
const STATUS_COLUMN = { mobile: 'mobile_build_status', desktop: 'desktop_build_status' };

/**
 * Offline bundle mode: package the rendered page into a ZIP so the runner can
 * ship the files inside the binary instead of loading a live URL.
 */
async function uploadOfflineBundle(project: Record<string, any>) {
  const bytes = buildOfflineZip(project);
  const storage = serviceSupabase();
  const path = `offline-bundles/${project.id}-${Date.now()}.zip`;
  const { error } = await storage.storage
    .from('builder-assets')
    .upload(path, new Blob([bytes], { type: 'application/zip' }), { contentType: 'application/zip', upsert: true });
  if (error) throw new Error(`The offline bundle could not be uploaded: ${error.message}`);

  const { data } = storage.storage.from('builder-assets').getPublicUrl(path);
  if (!data?.publicUrl) throw new Error('The offline bundle has no public URL.');
  return data.publicUrl;
}

async function handler(req: Request) {
  try {
    const base44 = await createClientFromRequest(req);
    const user = await base44.auth
      .me()
      .catch((error) => (error.status === 401 ? null : Promise.reject(error)));
    if (!user) return Response.json({ error: 'Please sign in to compile an app.' }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const projectId = String(body.project_id || '').trim();
    const target = String(body.target || '').trim();
    const offline = body.offline === true;

    if (!projectId) return Response.json({ error: 'project_id is required.' }, { status: 400 });
    if (!TARGETS.includes(target)) return Response.json({ error: 'Choose the mobile or desktop target.' }, { status: 400 });

    const project = await base44.entities.BuilderProject.get(projectId).catch((error) =>
      error.status === 404 ? null : Promise.reject(error)
    );
    if (!project) return Response.json({ error: 'That builder app could not be found.' }, { status: 404 });
    if (project.user_id && project.user_id !== user.id) {
      return Response.json({ error: 'This app belongs to another account.' }, { status: 403 });
    }

    const column = STATUS_COLUMN[target];
    if (project[column] === 'building') {
      return Response.json(
        { error: `A ${BUILDER_TARGETS[target].label.toLowerCase()} build for this app is already running.` },
        { status: 409 }
      );
    }
    if (!project.published_url) {
      return Response.json({ error: 'Publish the site first — the compiler needs a live address.' }, { status: 400 });
    }
    if (offline && !String(project.compiled_html || '').trim()) {
      return Response.json({ error: 'Save the design before compiling an offline bundle.' }, { status: 400 });
    }

    const github = await getGithubConfig();
    if (!github.configured) {
      return Response.json(
        {
          error: `The build pipeline is not connected yet. Missing ${github.missing.join(', ')} — connect your GitHub account in Settings, or add the Supabase function secrets.`,
        },
        { status: 400 }
      );
    }

    let zipUrl = '';
    if (offline) {
      try {
        zipUrl = await uploadOfflineBundle(project);
      } catch (error) {
        const failed = await base44.entities.BuilderProject.update(project.id, { [column]: 'failed' });
        return Response.json({ error: error.message, project: failed }, { status: 502 });
      }
    }

    try {
      await dispatchBuilderBuild({ github, project, target, zipUrl: zipUrl || undefined });
    } catch (error) {
      const failed = await base44.entities.BuilderProject.update(project.id, { [column]: 'failed' });
      return Response.json({ error: error.message, project: failed }, { status: 502 });
    }

    const updated = await base44.entities.BuilderProject.update(project.id, { [column]: 'building' });
    return Response.json({
      project: updated,
      target,
      event: BUILDER_TARGETS[target].event,
      offline: Boolean(zipUrl),
    });
  } catch (error) {
    return Response.json({ error: error.message || 'The build could not be started.' }, { status: 500 });
  }
}

serve(handler);
