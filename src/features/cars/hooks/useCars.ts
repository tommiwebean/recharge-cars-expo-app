import { useQuery } from '@tanstack/react-query';
import { useCallback, useState } from 'react';

import { carsQuery } from '../api/carsQuery';
import { getLoadErrorKind, type LoadErrorKind } from '../api/loadError';
import type { Car } from '../types';

/** What a screen shows for the car list. */
export type CarsState =
  | { status: 'loading' }
  | { status: 'error'; kind: LoadErrorKind; retrying: boolean; retry: () => void }
  | { status: 'success'; cars: readonly Car[] };

/** The car list from the shared query, as the state that a screen renders. */
export function useCars(): CarsState {
  const query = useQuery(carsQuery);
  const { refetch } = query;
  const kind = query.isError ? getLoadErrorKind(query.error) : undefined;

  // TanStack Query puts a query that never loaded back to pending when it fetches again, which
  // would replace the error with the loading state. The hook keeps showing the last error, so a
  // retry runs with the error, and the focus on its retry button, still on screen.
  const [errorKind, setErrorKind] = useState(kind);
  if (kind !== undefined && kind !== errorKind) {
    setErrorKind(kind);
  }

  // A second retry while one runs joins it: TanStack Query reuses the running fetch of a query
  // without data.
  const retry = useCallback(() => {
    void refetch();
  }, [refetch]);

  if (query.isSuccess) return { status: 'success', cars: query.data };
  if (errorKind === undefined) return { status: 'loading' };
  return { status: 'error', kind: errorKind, retrying: query.isFetching, retry };
}
