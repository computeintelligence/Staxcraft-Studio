import { serve } from '../_shared/serve.ts';

import { handleMobileBuildCallback } from '../_shared/buildCallbacks.ts';

// Kept for repositories whose workflow still calls this address.
async function handler(req) {
  return handleMobileBuildCallback(req);
}
serve(handler);
