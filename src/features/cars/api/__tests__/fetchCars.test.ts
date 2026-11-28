import { logWarning } from '@/lib/logError';

import { getCarsSource } from '../carsSource';
import { fetchCars, REQUEST_TIMEOUT_MS } from '../fetchCars';
import { CarsLoadError } from '../loadError';

jest.mock('@/lib/logError');
jest.mock('../carsSource');

const URL = 'https://example.com/cars.json';
const validCar = {
  id: 'xc90-recharge',
  modelName: 'XC90 Recharge',
  bodyType: 'suv',
  modelType: 'plug-in hybrid',
  imageUrl: '/images/xc90_recharge.jpg',
};

const mockedGetCarsSource = jest.mocked(getCarsSource);
let fetchMock: jest.SpiedFunction<typeof fetch>;

beforeEach(() => {
  jest.clearAllMocks();
  mockedGetCarsSource.mockReturnValue({ kind: 'url', url: URL });
  fetchMock = jest.spyOn(globalThis, 'fetch');
});

afterEach(() => {
  fetchMock.mockRestore();
  jest.useRealTimers();
});

function response(body: BodyInit, init: ResponseInit = {}): Response {
  return new Response(body, {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
    ...init,
  });
}

/**
 * A request that never answers and, like Expo's native fetch, rejects with a generic error when
 * its signal aborts, or at once when the signal has already aborted.
 */
function hangingFetch(): typeof fetch {
  return (_input, init) =>
    new Promise((_resolve, reject) => {
      const fail = () => reject(new Error('fetch failed: aborted'));
      if (init?.signal?.aborted) fail();
      init?.signal?.addEventListener('abort', fail);
    });
}

function request() {
  return fetchCars({ signal: new AbortController().signal });
}

async function errorFrom(promise: Promise<unknown>): Promise<unknown> {
  try {
    await promise;
  } catch (error) {
    return error;
  }
  throw new Error('Expected the promise to reject');
}

describe('fetchCars from the bundled copy', () => {
  it('returns the validated cars without a request', async () => {
    mockedGetCarsSource.mockReturnValue({ kind: 'bundled' });

    await expect(request()).resolves.toHaveLength(8);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

describe('fetchCars from a URL', () => {
  it('asks for JSON and returns the validated cars', async () => {
    fetchMock.mockResolvedValue(response(JSON.stringify([validCar])));

    await expect(request()).resolves.toEqual([validCar]);
    expect(fetchMock).toHaveBeenCalledWith(
      URL,
      expect.objectContaining({ headers: { Accept: 'application/json' } }),
    );
  });

  it('logs the entries it skipped, with their reasons', async () => {
    fetchMock.mockResolvedValue(
      response(JSON.stringify([validCar, { ...validCar, id: 'Bad Id' }])),
    );

    await expect(request()).resolves.toEqual([validCar]);
    expect(logWarning).toHaveBeenCalledWith(
      'fetchCars',
      'Skipped 1 invalid car: #1 id "Bad Id" is not a slug',
    );
  });

  it('counts several skipped entries in the plural', async () => {
    fetchMock.mockResolvedValue(response(JSON.stringify([validCar, 42, { ...validCar }])));

    await request();
    expect(logWarning).toHaveBeenCalledWith(
      'fetchCars',
      'Skipped 2 invalid cars: #1 not an object; #2 duplicate id "xc90-recharge"',
    );
  });

  it('rejects a response that is not 2xx as http, with its status', async () => {
    fetchMock.mockResolvedValue(response('Service Unavailable', { status: 503 }));

    expect(await errorFrom(request())).toMatchObject({ kind: 'http', status: 503 });
  });

  it('rejects a request that fails as network', async () => {
    fetchMock.mockRejectedValue(new TypeError('Network request failed'));

    expect(await errorFrom(request())).toMatchObject({ kind: 'network' });
  });

  it('rejects a body that fails while it streams as network', async () => {
    const body = new ReadableStream({
      start(controller) {
        controller.error(new Error('connection reset'));
      },
    });
    fetchMock.mockResolvedValue(response(body));

    expect(await errorFrom(request())).toMatchObject({ kind: 'network' });
  });

  it.each([
    ['an empty body', ''],
    ['HTML', '<!doctype html><title>Not found</title>'],
    ['invalid JSON', '[{"id": '],
  ])('rejects %s as invalid data', async (_name, body) => {
    fetchMock.mockResolvedValue(response(body));

    expect(await errorFrom(request())).toMatchObject({ kind: 'invalid-data' });
  });

  it('rejects JSON that is not a list of cars as invalid data', async () => {
    fetchMock.mockResolvedValue(response(JSON.stringify({ cars: [validCar] })));

    expect(await errorFrom(request())).toMatchObject({ kind: 'invalid-data' });
  });

  it('logs a response that does not say it is JSON', async () => {
    fetchMock.mockResolvedValue(
      response(JSON.stringify([validCar]), { headers: { 'Content-Type': 'text/html' } }),
    );

    await expect(request()).resolves.toEqual([validCar]);
    expect(logWarning).toHaveBeenCalledWith(
      'fetchCars',
      `Expected JSON from ${URL}, got text/html`,
    );
  });

  it('gives up after REQUEST_TIMEOUT_MS as timeout, even when fetch rejects with a generic error', async () => {
    jest.useFakeTimers();
    fetchMock.mockImplementation(hangingFetch());
    const pending = errorFrom(request());

    await jest.advanceTimersByTimeAsync(REQUEST_TIMEOUT_MS - 1);
    expect(jest.getTimerCount()).toBe(1);
    await jest.advanceTimersByTimeAsync(1);

    expect(await pending).toMatchObject({ kind: 'timeout' });
  });

  it('rethrows a cancellation by the caller unchanged, even when fetch rejects with a generic error', async () => {
    fetchMock.mockImplementation(hangingFetch());
    const controller = new AbortController();
    const pending = errorFrom(fetchCars({ signal: controller.signal }));

    controller.abort();
    const error = await pending;

    expect(error).not.toBeInstanceOf(CarsLoadError);
    expect(error).toEqual(new Error('fetch failed: aborted'));
  });

  it('passes on a cancellation that happened before the request started', async () => {
    fetchMock.mockImplementation(hangingFetch());
    const controller = new AbortController();
    controller.abort();

    const error = await errorFrom(fetchCars({ signal: controller.signal }));

    expect(error).not.toBeInstanceOf(CarsLoadError);
    expect(fetchMock.mock.calls[0]?.[1]?.signal?.aborted).toBe(true);
  });

  it('clears its timer after a success and after a failure', async () => {
    jest.useFakeTimers();

    fetchMock.mockResolvedValue(response(JSON.stringify([validCar])));
    await request();
    expect(jest.getTimerCount()).toBe(0);

    fetchMock.mockResolvedValue(response('Service Unavailable', { status: 503 }));
    await errorFrom(request());
    expect(jest.getTimerCount()).toBe(0);
  });
});
