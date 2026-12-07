import { QueryClient } from '@tanstack/react-query';
import { createRouter } from '@tanstack/react-router';
import { routeTree } from './routeTree.gen';

export function getRouter() {
  const queryClient = new QueryClient({
    defaultOptions: {
      // useQuery never suspends in TanStack Query v5 (that is useSuspenseQuery), so
      // an uncached query renders its isPending state, including during SSR.
      queries: { staleTime: 30_000, retry: 1 },
    },
  });
  return createRouter({
    routeTree,
    // The root route provides this client to the app through QueryClientProvider.
    context: { queryClient },
    defaultPreload: 'intent',
    scrollRestoration: true,
  });
}

declare module '@tanstack/react-router' {
  interface Register {
    router: ReturnType<typeof getRouter>;
  }
}
