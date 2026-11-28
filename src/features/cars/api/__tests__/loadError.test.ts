import { CarsLoadError, getLoadErrorKind } from '../loadError';

describe('CarsLoadError', () => {
  it('is an Error with its kind and message', () => {
    const error = new CarsLoadError('invalid-data', 'The car data is not a list');

    expect(error).toBeInstanceOf(Error);
    expect(error).toBeInstanceOf(CarsLoadError);
    expect(error.name).toBe('CarsLoadError');
    expect(error.kind).toBe('invalid-data');
    expect(error.message).toBe('The car data is not a list');
    expect(error.status).toBeUndefined();
  });

  it('carries the HTTP status of a failed response', () => {
    const error = new CarsLoadError('http', 'Loading the cars failed with HTTP 503', {
      status: 503,
    });

    expect(error.kind).toBe('http');
    expect(error.status).toBe(503);
  });

  it('keeps the error that caused it', () => {
    const cause = new TypeError('Network request failed');

    expect(new CarsLoadError('network', 'Loading the cars failed', { cause }).cause).toBe(cause);
  });
});

describe('getLoadErrorKind', () => {
  it('returns the kind of a car load error', () => {
    expect(getLoadErrorKind(new CarsLoadError('timeout', 'Loading the cars took too long'))).toBe(
      'timeout',
    );
  });

  it.each([
    ['an unexpected error', new TypeError('undefined is not a function')],
    ['a thrown string', 'Loading failed'],
    ['nothing', undefined],
  ])('returns unknown for %s', (_name, error) => {
    expect(getLoadErrorKind(error)).toBe('unknown');
  });
});
