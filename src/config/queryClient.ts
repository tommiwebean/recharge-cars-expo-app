import { QueryCache, QueryClient } from '@tanstack/react-query';

import { logError } from '@/lib/logError';

/** Long enough for a dropped connection to come back, short enough not to keep anyone waiting. */
const RETRY_DELAY_MS = 1000;

/**
 * The app's cache for server data.
 *
 * - The car list is one small file that does not change while the app runs, so a query fetches
 *   only when a screen needs data that is not there yet, or when the user retries. `'static'`
 *   also stops the refetch on focus of a failed query, which counts as stale whatever the stale
 *   time, so an error stays until the user retries. Data is never garbage collected, which also
 *   leaves no timer running in tests.
 * - Queries run even when the browser reports being offline (`networkMode: 'always'`); otherwise
 *   they pause and the screen loads forever instead of explaining the lost connection. This mode
 *   also turns off the refetch on reconnect.
 * - Each query decides whether to retry; `retryDelay` can be shortened in tests.
 * - Every failed query is logged; a cancelled one never reaches `onError`.
 */
export function createQueryClient({ retryDelay = RETRY_DELAY_MS } = {}): QueryClient {
  return new QueryClient({
    queryCache: new QueryCache({
      onError: (error, query) => logError(`query ${query.queryHash}`, error),
    }),
    defaultOptions: {
      queries: {
        staleTime: 'static',
        gcTime: Infinity,
        networkMode: 'always',
        retry: false,
        retryDelay,
      },
    },
  });
}
