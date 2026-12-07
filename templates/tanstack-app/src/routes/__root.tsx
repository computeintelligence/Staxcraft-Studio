/// <reference types="vite/client" />
import { useState, type ReactNode } from 'react';
import { QueryClientProvider, type QueryClient } from '@tanstack/react-query';
import { HeadContent, Link, Outlet, Scripts, createRootRouteWithContext } from '@tanstack/react-router';
import { auth, initApp } from '@yourbuilder/sdk';
import { getRuntimeConfig, toSdkConfig, type RuntimeConfig } from '../runtimeConfig';
import appCss from '../styles.css?url';

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [{ charSet: 'utf-8' }, { name: 'viewport', content: 'width=device-width, initial-scale=1' }, { title: 'My app' }],
    links: [{ rel: 'stylesheet', href: appCss }],
  }),
  // Runs on the server for the first request (reads edge-router headers) and in
  // the browser afterwards (reads window.__APP_CONFIG__ that the server embedded).
  beforeLoad: async () => {
    const config: Partial<RuntimeConfig> =
      typeof window !== 'undefined' && window.__APP_CONFIG__?.appId ? window.__APP_CONFIG__ : await getRuntimeConfig();
    initApp(toSdkConfig(config));
    const user = await auth.me().catch(() => null);
    return { config: { appId: config.appId, apiBaseUrl: config.apiBaseUrl }, user };
  },
  errorComponent: ({ error }) => (
    <div className="mx-auto max-w-lg rounded-lg border border-red-200 bg-red-50 p-6">
      <h1 className="font-semibold text-red-800">Something went wrong</h1>
      <p className="mt-2 break-words text-sm text-red-700">{error instanceof Error ? error.message : String(error)}</p>
    </div>
  ),
  component: RootComponent,
});

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  // Keep the provider's client stable across renders (a new client would drop the SSR cache).
  const [client] = useState(() => queryClient);
  return (
    <Shell>
      <QueryClientProvider client={client}>
        <Outlet />
      </QueryClientProvider>
    </Shell>
  );
}

function Shell({ children }: { children: ReactNode }) {
  const { config, user } = Route.useRouteContext();
  const navigate = Route.useNavigate();
  return (
    <html lang="en">
      <head>
        <HeadContent />
        {/* Public values only (never keys): lets the browser initialise the SDK without a round trip. */}
        <script dangerouslySetInnerHTML={{ __html: `window.__APP_CONFIG__=${JSON.stringify(config).replace(/</g, '\\u003c')}` }} />
      </head>
      <body>
        <header className="border-b border-slate-200 bg-white">
          <nav className="mx-auto flex max-w-3xl items-center justify-between px-4 py-3">
            <Link to="/" className="font-semibold">My app</Link>
            <div className="flex items-center gap-3 text-sm">
              {user ? (
                <>
                  <span className="text-slate-500">{user.email}</span>
                  <button
                    className="rounded-md border border-slate-300 px-3 py-1.5 hover:bg-slate-100"
                    onClick={async () => {
                      await auth.logout();
                      await navigate({ to: '/login', reloadDocument: true });
                    }}
                  >
                    Sign out
                  </button>
                </>
              ) : (
                <>
                  <Link to="/login" className="hover:underline">Sign in</Link>
                  <Link to="/register" className="rounded-md bg-slate-900 px-3 py-1.5 text-white hover:bg-slate-700">Create account</Link>
                </>
              )}
            </div>
          </nav>
        </header>
        <main className="mx-auto max-w-3xl px-4 py-8">{children}</main>
        <Scripts />
      </body>
    </html>
  );
}
