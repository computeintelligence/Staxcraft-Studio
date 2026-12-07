import { serve } from '../_shared/serve.ts';

import { handleDesktopBuildCallback } from '../_shared/buildCallbacks.ts';

/** Desktop completion endpoint: accepts the Windows / macOS / Linux callback. */
async function handler(req) {
  return handleDesktopBuildCallback(req);
}
serve(handler);
