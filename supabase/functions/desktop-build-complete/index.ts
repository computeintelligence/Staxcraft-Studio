import { serve } from '../_shared/serve.ts';
import { handleBuilderBuildCallback } from '../_shared/builderWebhooks.ts';

/**
 * Desktop completion endpoint (Windows .exe / macOS .dmg / Linux .AppImage).
 * Canonical URL: https://<project>.supabase.co/functions/v1/desktop-build-complete
 * Netlify also rewrites /api/webhooks/desktop-build-complete here.
 */
async function handler(req: Request) {
  return handleBuilderBuildCallback(req, 'desktop');
}
serve(handler);
