import { createApp, type AppClient } from './client';
import type { AppConfig } from './types';

export { createApp, SdkError } from './client';
export type { AppClient } from './client';
export * from './types';

let current: AppClient | null = null;

/**
 * Initialises the shared client. Safe to call on every request/render: during SSR
 * pass `serverHeaders` so each request carries its own auth. Returns the client.
 */
export function initApp(config: AppConfig): AppClient {
  current = createApp(config);
  return current;
}

export function getApp(): AppClient {
  if (!current) throw new Error('@yourbuilder/sdk: call initApp({ appId, apiBaseUrl }) before using the SDK.');
  return current;
}

export const db = { entity: (name: string) => getApp().db.entity(name) };
export const auth = {
  register: (...a: Parameters<AppClient['auth']['register']>) => getApp().auth.register(...a),
  login: (...a: Parameters<AppClient['auth']['login']>) => getApp().auth.login(...a),
  logout: () => getApp().auth.logout(),
  me: () => getApp().auth.me(),
};
export const storage = { upload: (...a: Parameters<AppClient['storage']['upload']>) => getApp().storage.upload(...a) };
export const ai = { complete: <T = unknown>(input: Parameters<AppClient['ai']['complete']>[0]) => getApp().ai.complete<T>(input) };
