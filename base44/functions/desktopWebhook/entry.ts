import { handleDesktopBuildCallback } from '../../shared/buildCallbacks.ts';

export default async function (req) {
  return handleDesktopBuildCallback(req);
}