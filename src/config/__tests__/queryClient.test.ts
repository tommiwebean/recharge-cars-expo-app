import {
  focusManager,
  onlineManager,
  QueryObserver,
  type QueryClient,
} from '@tanstack/react-query';

import { logError } from '@/lib/logError';

import { createQueryClient } from '../queryClient';

jest.mock('@/lib/logError');

beforeEach(() => {
  jest.clearAllMocks();
});

afterEach(() => {
  onlineManager.setOnline(true);
  focusManager.setFocused(undefined);
});

/** Watches a query, as a mounted screen does, until it fails; resolves with the way to stop. */
function watchUntilFailed(client: QueryClient, queryFn: () => Promise<string>) {
  const observer = new QueryObserver(client, { queryKey: ['cars'], queryFn });

  return new Promise<() => void>((resolve) => {
    const unsubscribe = observer.subscribe((result) => {
      if (result.isError) resolve(unsubscribe);
    });
  });
}

describe('createQueryClient', () => {
  it('keeps data for the whole session and leaves retries to each query', () => {
    expect(createQueryClient().getDefaultOptions().queries).toMatchObject({
      staleTime: 'static',
      gcTime: Infinity,
      retry: false,
    });
  });

  it.each([
    [
      'the window regains focus',
      () => {
        focusManager.setFocused(false);
        focusManager.setFocused(true);
      },
    ],
    [
      'the connection comes back',
      () => {
        onlineManager.setOnline(false);
        onlineManager.setOnline(true);
      },
    ],
  ])('leaves a failed query for the user to retry when %s', async (_event, regain) => {
    const client = createQueryClient();
    const queryFn = jest.fn(() => Promise.reject(new Error('Loading failed')));
    client.mount();
    const stopWatching = await watchUntilFailed(client, queryFn);

    regain();
    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(queryFn).toHaveBeenCalledTimes(1);
    stopWatching();
    client.unmount();
  });

  it('runs a query while the device reports being offline, so it can end in an error', async () => {
    onlineManager.setOnline(false);

    await expect(
      createQueryClient().fetchQuery({ queryKey: ['offline'], queryFn: async () => 'loaded' }),
    ).resolves.toBe('loaded');
  });

  it('logs the error of a failed query', async () => {
    const error = new Error('Loading failed');

    await expect(
      createQueryClient().fetchQuery({ queryKey: ['cars'], queryFn: () => Promise.reject(error) }),
    ).rejects.toBe(error);
    expect(logError).toHaveBeenCalledWith('query ["cars"]', error);
  });

  it('does not log a query that was cancelled', async () => {
    const client = createQueryClient();
    const pending = client.fetchQuery({
      queryKey: ['cars'],
      queryFn: ({ signal }) =>
        new Promise((_resolve, reject) => {
          signal.addEventListener('abort', () => reject(new Error('aborted')));
        }),
    });

    await client.cancelQueries({ queryKey: ['cars'] });

    await expect(pending).rejects.toBeDefined();
    expect(logError).not.toHaveBeenCalled();
  });

  it('waits the given delay between retries', () => {
    expect(createQueryClient({ retryDelay: 0 }).getDefaultOptions().queries?.retryDelay).toBe(0);
  });
});
