import { formatCarName } from './carNames';
import type { Car } from './types';

/** The two pages of each car: the brief links every card to `/learn/{id}` and `/shop/{id}`. */
export type CarPageIntent = 'learn' | 'shop';

/** The heading and document title of the page of a car that the data does not have. */
export const CAR_NOT_FOUND_TITLE = 'Car not found';

/** The heading and document title of a car page whose data failed to load. */
export const CAR_LOAD_ERROR_TITLE = 'This car could not be loaded';

/**
 * The heading and document title of a car's page. The pre-rendered page and the browser take it
 * from here, so the two always agree.
 */
export function carPageTitle(intent: CarPageIntent, car: Car): string {
  const name = formatCarName(car);
  return intent === 'learn' ? `Learn about ${name}` : `Shop ${name}`;
}
