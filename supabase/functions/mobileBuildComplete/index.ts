import { serve } from '../_shared/serve.ts';

import { handleMobileBuildCallback } from '../_shared/buildCallbacks.ts';

/** Mobile completion endpoint: accepts the Android / iOS runner callback. */
async function handler(req) {
  return handleMobileBuildCallback(req);
}
serve(handler);
