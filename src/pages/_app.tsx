import '@mantine/core/styles.css';
import '@mantine/tiptap/styles.css';
import '~/styles/globals.css';

import { MantineProvider } from '@mantine/core';
import {
  type DehydratedState,
  HydrationBoundary,
  QueryClientProvider,
} from '@tanstack/react-query';
import type { AppType } from 'next/app';
import { NuqsAdapter } from 'nuqs/adapters/next/pages';
import { useState } from 'react';
import type { Session } from '~/lib/clients';
import { cssVariablesResolver, theme } from '~/theme';
import { makeQueryClient, makeTrpcClient, TRPCProvider } from '~/utils/api';

const MyApp: AppType<{
  session: Session | null;
  trpcState?: DehydratedState;
}> = ({ Component, pageProps }) => {
  const [queryClient] = useState(makeQueryClient);
  const [trpcClient] = useState(makeTrpcClient);

  return (
    <NuqsAdapter>
      <div className="app-root">
        <MantineProvider
          theme={theme}
          cssVariablesResolver={cssVariablesResolver}
          defaultColorScheme="auto"
        >
          <QueryClientProvider client={queryClient}>
            <TRPCProvider trpcClient={trpcClient} queryClient={queryClient}>
              <HydrationBoundary state={pageProps.trpcState}>
                <Component {...pageProps} />
              </HydrationBoundary>
            </TRPCProvider>
          </QueryClientProvider>
        </MantineProvider>
      </div>
    </NuqsAdapter>
  );
};

export default MyApp;
