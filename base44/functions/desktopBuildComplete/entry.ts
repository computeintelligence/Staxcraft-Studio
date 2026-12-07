import { handleDesktopBuildCallback } from '../../shared/buildCallbacks.ts';

/** Desktop completion endpoint: accepts the Windows / macOS / Linux callback. */
export default async function (req) {
  return handleDesktopBuildCallback(req);
}