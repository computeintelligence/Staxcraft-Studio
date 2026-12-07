import { serve } from '../_shared/serve.ts';

import { handleDesktopBuildCallback } from '../_shared/buildCallbacks.ts';

async function handler(req) {
  return handleDesktopBuildCallback(req);
}
serve(handler);
