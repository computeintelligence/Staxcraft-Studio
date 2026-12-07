import { handleMobileBuildCallback } from '../../shared/buildCallbacks.ts';

// Kept for repositories whose workflow still calls this address.
export default async function (req) {
  return handleMobileBuildCallback(req);
}