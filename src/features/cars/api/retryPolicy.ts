import { CarsLoadError } from './loadError';

const MAX_RETRIES = 1;
const FIRST_SERVER_ERROR_STATUS = 500;

/**
 * Whether the cars query tries again after `failureCount` failures (0 after the first). It retries
 * once, and only failures that can pass on their own: a network failure or a 5xx response. A
 * timeout has already waited the full time, and a 4xx response, invalid data or an unexpected
 * error will not change on a second try.
 */
export function shouldRetry(failureCount: number, error: unknown): boolean {
  if (failureCount >= MAX_RETRIES || !(error instanceof CarsLoadError)) return false;
  if (error.kind === 'network') return true;
  return error.kind === 'http' && (error.status ?? 0) >= FIRST_SERVER_ERROR_STATUS;
}
