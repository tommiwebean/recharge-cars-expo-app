import type { BodyType, Car } from './types';

const LABELS: Record<BodyType, string> = { suv: 'SUV', estate: 'Estate', sedan: 'Sedan' };

/** The label of a body type, the one place the filter and the cards take it from. */
export function formatBodyType(bodyType: BodyType): string {
  return LABELS[bodyType];
}

/** The body types of the cars, each once, in the order of the cars: the filter's choices. */
export function bodyTypesOf(cars: readonly Car[]): BodyType[] {
  return [...new Set(cars.map((car) => car.bodyType))];
}
