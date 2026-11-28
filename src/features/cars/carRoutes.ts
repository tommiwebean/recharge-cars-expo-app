// Build-time data for the car routes: their static params and pre-rendered titles. Screens never
// use it; at runtime they read the cars through the cars query. The route files import it, so it
// parses only when called, never when the module loads.
import type { Metadata } from 'expo-router/server';

import carsJson from '../../../public/api/cars.json';

import { parseCars } from './api/parseCars';
import { CAR_NOT_FOUND_TITLE, carPageTitle, type CarPageIntent } from './carPages';
import type { Car } from './types';

/**
 * The cars as the build reads them. Unlike the app, the build is strict: one invalid entry fails
 * the web export instead of leaving that car's pages out.
 */
export function readCarsStrictly(json: unknown): Car[] {
  const { cars, skipped } = parseCars(json);
  if (skipped.length > 0) {
    const reasons = skipped.map(({ index, reason }) => `entry ${index}: ${reason}`).join('; ');
    throw new Error(`The car data has invalid entries (${reasons})`);
  }
  return cars;
}

/** The `id` of every car, for the routes' `generateStaticParams`. */
export function carRouteParams(): { id: string }[] {
  return readCarsStrictly(carsJson).map(({ id }) => ({ id }));
}

/** The pre-rendered title of a car page, for the routes' `generateMetadata`. */
export function carPageMetadata(
  intent: CarPageIntent,
  id: string | string[] | undefined,
): Metadata {
  const car =
    typeof id === 'string'
      ? readCarsStrictly(carsJson).find((entry) => entry.id === id)
      : undefined;

  return { title: car === undefined ? CAR_NOT_FOUND_TITLE : carPageTitle(intent, car) };
}
