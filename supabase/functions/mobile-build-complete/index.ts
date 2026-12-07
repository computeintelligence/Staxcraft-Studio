import { serve } from '../_shared/serve.ts';
import { handleBuilderBuildCallback } from '../_shared/builderWebhooks.ts';

/**
 * Mobile completion endpoint (Android APK / AAB).
 * Canonical URL: https://<project>.supabase.co/functions/v1/mobile-build-complete
 * Netlify also rewrites /api/webhooks/mobile-build-complete here.
 */
async function handler(req: Request) {
  return handleBuilderBuildCallback(req, 'mobile');
}
serve(handler);
