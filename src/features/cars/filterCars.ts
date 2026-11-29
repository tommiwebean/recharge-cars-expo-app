import { formatBodyType } from './bodyTypes';
import type { BodyType, Car } from './types';

/** The cars of a body type, in their order, or every car when no body type is chosen. */
export function filterCars(cars: readonly Car[], bodyType: BodyType | undefined): readonly Car[] {
  return bodyType === undefined ? cars : cars.filter((car) => car.bodyType === bodyType);
}

/** What the filter shows after a choice, such as "Showing 2 Sedan cars". */
export function filterStatus(count: number, bodyType: BodyType | undefined): string {
  const noun = count === 1 ? 'car' : 'cars';
  if (bodyType !== undefined) return `Showing ${count} ${formatBodyType(bodyType)} ${noun}`;
  return count === 1 ? `Showing 1 ${noun}` : `Showing all ${count} ${noun}`;
}
