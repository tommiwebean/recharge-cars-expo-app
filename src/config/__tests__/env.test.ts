import { logWarning } from '@/lib/logError';

import { env, parseCarsApiUrl } from '../env';

jest.mock('@/lib/logError');

beforeEach(() => {
  jest.clearAllMocks();
});

describe('parseCarsApiUrl', () => {
  it.each([
    'https://example.com/api/cars.json',
    'http://localhost:3000/cars',
    'https://api.example.com:8443/v1/cars?model=xc90#top',
    'http://192.168.1.20:8081/cars.json',
    'https://[::1]:3000/cars.json',
    'https://example.com',
  ])('keeps the absolute URL %s', (url) => {
    expect(parseCarsApiUrl(url)).toBe(url);
    expect(logWarning).not.toHaveBeenCalled();
  });

  it('trims the surrounding whitespace', () => {
    expect(parseCarsApiUrl('  https://example.com/cars.json\n')).toBe(
      'https://example.com/cars.json',
    );
  });

  it.each([undefined, '', '   '])('treats %p as not configured, without a warning', (value) => {
    expect(parseCarsApiUrl(value)).toBeUndefined();
    expect(logWarning).not.toHaveBeenCalled();
  });

  it.each([
    '/api/cars.json',
    'example.com/cars.json',
    'ftp://example.com/cars.json',
    'https://',
    'https://:3000/cars.json',
    'https://example.com:bad/cars.json',
    'https://example.com:70000/cars.json',
    'https://exa_mple.com/cars.json',
    'https://-example.com/cars.json',
    'https://user:secret@example.com/cars.json',
  ])('ignores %s with a warning', (value) => {
    expect(parseCarsApiUrl(value)).toBeUndefined();
    expect(logWarning).toHaveBeenCalledWith(
      'env',
      `EXPO_PUBLIC_CARS_API_URL is not an absolute http(s) URL, so it is ignored: ${value}`,
    );
  });
});

describe('env', () => {
  it('has no cars API URL when none is configured', () => {
    expect(env.carsApiUrl).toBeUndefined();
  });
});
