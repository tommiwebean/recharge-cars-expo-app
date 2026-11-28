import { env } from '@/config/env';

/** Where the cars come from: a URL to fetch, or the copy bundled with the app. */
export type CarsSource = { kind: 'url'; url: string } | { kind: 'bundled' };

/**
 * Where the iOS and Android apps load the cars from: the configured URL, or else the copy bundled
 * with the app, because a native app has no web origin to fetch a relative path from. The web
 * version is `carsSource.web.ts`.
 */
export function getCarsSource(): CarsSource {
  return env.carsApiUrl ? { kind: 'url', url: env.carsApiUrl } : { kind: 'bundled' };
}
