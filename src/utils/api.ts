import { QueryClient } from '@tanstack/react-query';
import {
  createTRPCClient,
  httpBatchLink,
  loggerLink,
  routerType,
} from '@trpc/client';
import { createTRPCContext } from '@trpc/tanstack-react-query';
import superjson from 'superjson';
import type { AppRouter } from '~/server/api/root';

/**
 * Shared tRPC context for the app. `useTRPC()` returns the options proxy used
 * with TanStack Query's `useQuery` / `useMutation` hooks.
 */
export const { TRPCProvider, useTRPC, useTRPCClient } = createTRPCContext({
  router: routerType<AppRouter>(),
});

export const getBaseUrl = () => {
  if (typeof window !== 'undefined') {
    return '';
  }

  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  }

  return `http://localhost:${process.env.PORT ?? 3000}`;
};

export const makeQueryClient = () =>
  new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 30 * 1000,
        retry: 1,
        refetchOnWindowFocus: false,
      },
      mutations: {
        retry: 0,
      },
    },
  });

export const makeTrpcClient = () =>
  createTRPCClient({
    router: routerType<AppRouter>(),
    links: [
      loggerLink({
        enabled: (opts) =>
          (process.env.NODE_ENV === 'development' &&
            typeof window !== 'undefined') ||
          (opts.direction === 'down' && opts.result instanceof Error),
      }),
      httpBatchLink({
        transformer: superjson,
        url: `${getBaseUrl()}/api/trpc`,
        fetch: (url, options) =>
          fetch(url, {
            ...options,
            credentials: 'include',
          } as RequestInit),
      }),
    ],
  });
