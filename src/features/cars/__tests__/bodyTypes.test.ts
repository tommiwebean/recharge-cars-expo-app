import shippedCars from '../../../../public/api/cars.json';

import { bodyTypesOf, formatBodyType } from '../bodyTypes';
import type { Car } from '../types';

// The shipped file holds valid cars, as the shipped data test checks.
const cars = shippedCars as Car[];

describe('formatBodyType', () => {
  it.each([
    ['suv', 'SUV'],
    ['estate', 'Estate'],
    ['sedan', 'Sedan'],
  ] as const)('labels %s as %s', (bodyType, label) => {
    expect(formatBodyType(bodyType)).toBe(label);
  });
});

describe('bodyTypesOf', () => {
  it('gives each body type of the cars once, in the order of the cars', () => {
    expect(bodyTypesOf(cars)).toEqual(['suv', 'estate', 'sedan']);
  });

  it('gives no body types for no cars', () => {
    expect(bodyTypesOf([])).toEqual([]);
  });
});
