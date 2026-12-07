import { createIsomorphicFn } from '@tanstack/react-start';
import { getRequestHeaders } from '@tanstack/react-start/server';

export interface RuntimeConfig {
  appId: string;
  apiBaseUrl: string;
  /** Forwarded so SSR loaders act as the signed-in end user. */
  cookie: string;
  authorization: string;
}

declare global {
  interface Window {
    __APP_CONFIG__?: Partial<RuntimeConfig>;
  }
}

const pick = (headers: unknown, name: string): string => {
  const h = headers as { get?: (n: string) => string | null } & Record<string, string | undefined>;
  return (typeof h?.get === 'function' ? h.get(name) : h?.[name]) || '';
};

/**
 * Tenant context. On the server the edge router's headers are authoritative
 * (local dev falls back to APP_ID / API_BASE_URL); in the browser it comes from
 * the window.__APP_CONFIG__ the server embedded.
 */
export const getRuntimeConfig = createIsomorphicFn()
  .server((): RuntimeConfig => {
    const headers = getRequestHeaders();
    return {
      appId: pick(headers, 'x-app-id') || process.env.APP_ID || '',
      apiBaseUrl: pick(headers, 'x-api-base-url') || process.env.API_BASE_URL || '',
      cookie: pick(headers, 'cookie'),
      authorization: pick(headers, 'authorization'),
    };
  })
  .client((): RuntimeConfig => ({
    appId: window.__APP_CONFIG__?.appId || '',
    apiBaseUrl: window.__APP_CONFIG__?.apiBaseUrl || '',
    cookie: '',
    authorization: '',
  }));

export function toSdkConfig(config: Partial<RuntimeConfig>) {
  return {
    appId: config.appId || '',
    apiBaseUrl: config.apiBaseUrl || '',
    serverHeaders: { cookie: config.cookie, authorization: config.authorization },
  };
}
