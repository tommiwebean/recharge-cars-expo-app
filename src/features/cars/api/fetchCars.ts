import { logWarning } from '@/lib/logError';

import type { Car } from '../types';
import { getBundledCarsJson } from './bundledCars';
import { getCarsSource } from './carsSource';
import { CarsLoadError } from './loadError';
import { parseCars } from './parseCars';

/** How long loading the cars may take, reading the body included. */
export const REQUEST_TIMEOUT_MS = 10_000;

/**
 * Loads and validates the cars from `getCarsSource()`. Rejects with a `CarsLoadError`: `http` for a
 * response that is not 2xx, `timeout` after `REQUEST_TIMEOUT_MS`, `network` for any other failure
 * to get the body, and `invalid-data` for a body that is not valid car data. A cancellation by the
 * caller is rethrown unchanged. Skipped entries are logged as a warning.
 */
export async function fetchCars({ signal }: { signal: AbortSignal }): Promise<Car[]> {
  const source = getCarsSource();
  const json =
    source.kind === 'bundled' ? getBundledCarsJson() : await requestJson(source.url, signal);

  const { cars, skipped } = parseCars(json);
  if (skipped.length > 0) {
    const reasons = skipped.map(({ index, reason }) => `#${index} ${reason}`).join('; ');
    logWarning(
      'fetchCars',
      `Skipped ${skipped.length} invalid ${skipped.length === 1 ? 'car' : 'cars'}: ${reasons}`,
    );
  }
  return cars;
}

async function requestJson(url: string, signal: AbortSignal): Promise<unknown> {
  const body = await requestBody(url, signal);
  try {
    return JSON.parse(body);
  } catch (error) {
    throw new CarsLoadError('invalid-data', `The car data from ${url} is not JSON`, {
      cause: error,
    });
  }
}

/**
 * Fetches the body as text, so that a failure while it streams counts as a transport failure and
 * only a body that is not JSON counts as invalid data.
 */
async function requestBody(url: string, signal: AbortSignal): Promise<string> {
  // An own controller and timer instead of AbortSignal.timeout() and AbortSignal.any(): React
  // Native's timeout signal never clears its timer, AbortSignal.any() needs Safari 17.4, and
  // Jest's fake timers drive neither.
  const controller = new AbortController();
  let timedOut = false;
  const timer = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, REQUEST_TIMEOUT_MS);
  const cancel = () => controller.abort();
  signal.addEventListener('abort', cancel, { once: true });
  if (signal.aborted) controller.abort();

  try {
    const response = await fetch(url, {
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    });
    if (!response.ok) {
      throw new CarsLoadError(
        'http',
        `Loading the cars from ${url} failed with HTTP ${response.status}`,
        {
          status: response.status,
        },
      );
    }
    const contentType = response.headers.get('Content-Type');
    if (contentType !== null && !contentType.includes('json')) {
      logWarning('fetchCars', `Expected JSON from ${url}, got ${contentType}`);
    }
    return await response.text();
  } catch (error) {
    if (error instanceof CarsLoadError) throw error;
    // Expo's native fetch rejects with the same generic error whatever ended the request, so the
    // flags tell a cancellation and a timeout apart from a network failure.
    if (signal.aborted) throw error;
    if (timedOut) {
      throw new CarsLoadError(
        'timeout',
        `Loading the cars from ${url} took longer than ${REQUEST_TIMEOUT_MS} ms`,
        {
          cause: error,
        },
      );
    }
    throw new CarsLoadError('network', `Loading the cars from ${url} failed`, { cause: error });
  } finally {
    clearTimeout(timer);
    signal.removeEventListener('abort', cancel);
  }
}
