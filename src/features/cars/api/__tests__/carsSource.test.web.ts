import { env } from '@/config/env';

import { getCarsSource } from '../carsSource';

jest.mock('@/config/env', () => ({ env: { carsApiUrl: undefined } }));

afterEach(() => {
  env.carsApiUrl = undefined;
});

describe('the car data source on the web', () => {
  it('is the file served from public/ when no URL is configured', () => {
    expect(getCarsSource()).toEqual({ kind: 'url', url: '/api/cars.json' });
  });

  it('is the configured URL', () => {
    env.carsApiUrl = 'https://example.com/cars.json';

    expect(getCarsSource()).toEqual({ kind: 'url', url: 'https://example.com/cars.json' });
  });
});
