import { QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react-native';
import type { PropsWithChildren } from 'react';

import { createQueryClient } from '@/config/queryClient';

import { fetchCars } from '../../api/fetchCars';
import { CarsLoadError } from '../../api/loadError';
import type { Car } from '../../types';
import { useCars, type CarsState } from '../useCars';

jest.mock('../../api/fetchCars');
jest.mock('@/lib/logError');

const mockedFetchCars = jest.mocked(fetchCars);
const car: Car = {
  id: 'xc90-recharge',
  modelName: 'XC90 Recharge',
  bodyType: 'suv',
  modelType: 'plug-in hybrid',
  imageUrl: '/images/xc90_recharge.jpg',
};
const notFound = new CarsLoadError('http', 'Loading the cars failed with HTTP 404', {
  status: 404,
});

function renderUseCars() {
  const client = createQueryClient({ retryDelay: 0 });

  function Providers({ children }: PropsWithChildren) {
    return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
  }

  return renderHook(useCars, { wrapper: Providers });
}

/** Presses Try again on the error that the hook reports. */
function retry(state: CarsState) {
  if (state.status !== 'error') throw new Error(`Expected an error, got ${state.status}`);
  state.retry();
}

beforeEach(() => {
  jest.clearAllMocks();
});

describe('useCars', () => {
  it('reports loading until the cars arrive', async () => {
    const load = Promise.withResolvers<Car[]>();
    mockedFetchCars.mockReturnValue(load.promise);
    const { result } = await renderUseCars();

    expect(result.current).toEqual({ status: 'loading' });

    load.resolve([car]);

    await waitFor(() => expect(result.current).toEqual({ status: 'success', cars: [car] }));
  });

  it.each([
    ['a car load error', new CarsLoadError('invalid-data', 'Not a list'), 'invalid-data'],
    ['an unexpected error', new TypeError('undefined is not a function'), 'unknown'],
  ])('reports %s with its kind, without retrying', async (_name, error, kind) => {
    const load = Promise.withResolvers<Car[]>();
    mockedFetchCars.mockReturnValue(load.promise);
    const { result } = await renderUseCars();

    expect(result.current).toEqual({ status: 'loading' });

    load.reject(error);

    await waitFor(() =>
      expect(result.current).toEqual({
        status: 'error',
        kind,
        retrying: false,
        retry: expect.any(Function),
      }),
    );
    expect(mockedFetchCars).toHaveBeenCalledTimes(1);
  });

  it('keeps the error while a retry runs, then shows the cars', async () => {
    const retryLoad = Promise.withResolvers<Car[]>();
    mockedFetchCars.mockRejectedValueOnce(notFound).mockReturnValueOnce(retryLoad.promise);
    const { result } = await renderUseCars();
    await waitFor(() => expect(result.current).toMatchObject({ status: 'error', retrying: false }));

    await act(() => retry(result.current));

    await waitFor(() =>
      expect(result.current).toEqual({
        status: 'error',
        kind: 'http',
        retrying: true,
        retry: expect.any(Function),
      }),
    );

    retryLoad.resolve([car]);

    await waitFor(() => expect(result.current).toEqual({ status: 'success', cars: [car] }));
  });

  it('shows the new error when a retry fails', async () => {
    mockedFetchCars
      .mockRejectedValueOnce(notFound)
      .mockRejectedValueOnce(new CarsLoadError('invalid-data', 'Not a list'));
    const { result } = await renderUseCars();
    await waitFor(() => expect(result.current).toMatchObject({ status: 'error', kind: 'http' }));

    await act(() => retry(result.current));

    await waitFor(() =>
      expect(result.current).toMatchObject({
        status: 'error',
        kind: 'invalid-data',
        retrying: false,
      }),
    );
  });

  it('joins a retry that is already running instead of loading again', async () => {
    mockedFetchCars.mockRejectedValueOnce(notFound).mockReturnValue(new Promise<Car[]>(() => {}));
    const { result } = await renderUseCars();
    await waitFor(() => expect(result.current).toMatchObject({ status: 'error' }));

    await act(() => {
      retry(result.current);
      retry(result.current);
    });

    expect(mockedFetchCars).toHaveBeenCalledTimes(2);
  });
});
