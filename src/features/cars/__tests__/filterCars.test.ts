import shippedCars from '../../../../public/api/cars.json';

import { bodyTypeFromParam, filterCars, filterStatus } from '../filterCars';
import type { BodyType, Car } from '../types';

// The shipped file holds valid cars, as the shipped data test checks.
const cars = shippedCars as Car[];

describe('filterCars', () => {
  it('keeps the cars of the chosen body type, in their order', () => {
    expect(filterCars(cars, 'sedan').map(({ id }) => id)).toEqual(['s90-recharge', 's60-recharge']);
  });

  it('keeps every car when no body type is chosen', () => {
    expect(filterCars(cars, undefined)).toEqual(cars);
  });
});

describe('filterStatus', () => {
  it.each<[string, number, BodyType | undefined]>([
    ['Showing 2 Sedan cars', 2, 'sedan'],
    ['Showing 1 Estate car', 1, 'estate'],
    ['Showing all 8 cars', 8, undefined],
    ['Showing 1 car', 1, undefined],
  ])('says "%s"', (message, count, bodyType) => {
    expect(filterStatus(count, bodyType)).toBe(message);
  });
});

describe('bodyTypeFromParam', () => {
  const AVAILABLE: readonly BodyType[] = ['suv', 'estate', 'sedan'];

  it('takes a body type of the cars from the address', () => {
    expect(bodyTypeFromParam('sedan', AVAILABLE)).toBe('sedan');
  });

  it.each<[string, string | string[] | undefined, readonly BodyType[]]>([
    ['an unknown value', 'truck', AVAILABLE],
    ['a repeated value', ['sedan', 'suv'], AVAILABLE],
    ['no value', undefined, AVAILABLE],
    ['a body type that no car has', 'sedan', ['suv', 'estate']],
  ])('takes no body type, so every car, from %s', (_case, value, available) => {
    expect(bodyTypeFromParam(value, available)).toBeUndefined();
  });
});
