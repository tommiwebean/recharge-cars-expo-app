import { env } from '@/config/env';

import type { CarsSource } from './carsSource';

/** Where the web app loads the cars from: the configured URL, or else the file in `public/`. */
export function getCarsSource(): CarsSource {
  return { kind: 'url', url: env.carsApiUrl ?? '/api/cars.json' };
}
