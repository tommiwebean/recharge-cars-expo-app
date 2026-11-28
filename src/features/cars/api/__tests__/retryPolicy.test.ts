import { CarsLoadError } from '../loadError';
import { shouldRetry } from '../retryPolicy';

const networkError = new CarsLoadError('network', 'Loading the cars failed');

describe('shouldRetry', () => {
  it.each([
    ['a network failure', networkError],
    ['an HTTP 500', new CarsLoadError('http', 'HTTP 500', { status: 500 })],
    ['an HTTP 503', new CarsLoadError('http', 'HTTP 503', { status: 503 })],
  ])('retries %s once', (_name, error) => {
    expect(shouldRetry(0, error)).toBe(true);
    expect(shouldRetry(1, error)).toBe(false);
  });

  it.each([
    ['a timeout, which already waited the full time', new CarsLoadError('timeout', 'Too slow')],
    ['an HTTP 404', new CarsLoadError('http', 'HTTP 404', { status: 404 })],
    ['an HTTP failure without a status', new CarsLoadError('http', 'HTTP failure')],
    ['invalid data', new CarsLoadError('invalid-data', 'Not a list')],
    ['an unexpected error', new TypeError('undefined is not a function')],
  ])('does not retry %s', (_name, error) => {
    expect(shouldRetry(0, error)).toBe(false);
  });
});
