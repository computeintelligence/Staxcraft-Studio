import { serve } from '../_shared/serve.ts';

import { createClientFromRequest } from '../_shared/supabaseShim.ts';
import { getGithubConfig } from '../_shared/githubConfig.ts';
import { diagnoseBundle } from '../_shared/githubBundleDiagnostics.ts';

async function handler(req) {
  try {
    const base44 = await createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: 'Please sign in.' }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const buildId = String(body.build_id || '').trim();
    if (!buildId || buildId.length > 100) return Response.json({ error: 'build_id is required.' }, { status: 400 });
    if (body.kind && !['mobile', 'desktop'].includes(body.kind)) return Response.json({ error: 'Choose mobile or desktop.' }, { status: 400 });
    const kind = body.kind === 'desktop' ? 'desktop' : 'mobile';
    const entity = kind === 'desktop' ? base44.entities.DesktopBuild : base44.entities.Build;
    const build = await entity.get(buildId).catch((e) => (e.status === 404 ? null : Promise.reject(e)));
    if (!build) return Response.json({ error: 'Build not found.' }, { status: 404 });
    if (kind === 'desktop' && build.build_type !== 'zip') return Response.json({ state: 'not_applicable' });
    if (kind === 'mobile') {
      const project = build.project_id
        ? await base44.entities.Project.get(build.project_id).catch((e) => (e.status === 404 ? null : Promise.reject(e)))
        : null;
      if (!project || project.source_type !== 'zip_codebase') return Response.json({ state: 'not_applicable' });
    }
    const config = await getGithubConfig();
    if (!config.configured) {
      return Response.json({
        state: 'unknown',
        message: 'The build pipeline is not connected, so the runner log cannot be read.',
      });
    }

    return Response.json(await diagnoseBundle(config, build, kind));
  } catch (error) {
    return Response.json({ error: error?.message || 'The bundling check failed.' }, { status: 500 });
  }
}
serve(handler);
