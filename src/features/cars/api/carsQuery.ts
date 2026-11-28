import { queryOptions } from '@tanstack/react-query';

import { fetchCars } from './fetchCars';
import { shouldRetry } from './retryPolicy';

/** The car list: one cache entry that every screen shares. */
export const carsQuery = queryOptions({
  queryKey: ['cars'],
  // The signal lets the query cancel a request that no screen needs any more.
  queryFn: ({ signal }) => fetchCars({ signal }),
  retry: shouldRetry,
});
