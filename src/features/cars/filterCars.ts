import { formatBodyType } from './bodyTypes';
import type { BodyType, Car } from './types';

/**
 * The body type that the address chooses: its `bodyType` parameter, when that is one body type of
 * the cars. Anything else, such as an unknown value, a repeated one or a body type that no car has,
 * chooses none, so every car shows.
 */
export function bodyTypeFromParam(
  value: string | string[] | undefined,
  available: readonly BodyType[],
): BodyType | undefined {
  return typeof value === 'string' ? available.find((bodyType) => bodyType === value) : undefined;
}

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
