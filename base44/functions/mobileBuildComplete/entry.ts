import { handleMobileBuildCallback } from '../../shared/buildCallbacks.ts';

/** Mobile completion endpoint: accepts the Android / iOS runner callback. */
export default async function (req) {
  return handleMobileBuildCallback(req);
}