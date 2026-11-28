import shippedCars from '../../../../public/api/cars.json';
import { carPageMetadata, carRouteParams, readCarsStrictly } from '../carRoutes';

const validEntry = {
  id: 'xc90-recharge',
  modelName: 'XC90 Recharge',
  bodyType: 'suv',
  modelType: 'plug-in hybrid',
  imageUrl: '/images/xc90_recharge.jpg',
};

describe('readCarsStrictly', () => {
  it('fails on one invalid entry, so the web export fails rather than leave a page out', () => {
    expect(() => readCarsStrictly([validEntry, { ...validEntry, id: 'Not a slug' }])).toThrow(
      'The car data has invalid entries (entry 1: id "Not a slug" is not a slug)',
    );
  });

  it('fails on data that is not a list', () => {
    expect(() => readCarsStrictly({ cars: [validEntry] })).toThrow('The car data is not a list');
  });

  it('returns the cars of valid data', () => {
    expect(readCarsStrictly([validEntry])).toEqual([validEntry]);
  });
});

describe('carRouteParams', () => {
  it('lists the id of every shipped car', () => {
    expect(carRouteParams()).toEqual(shippedCars.map(({ id }) => ({ id })));
  });
});

describe('carPageMetadata', () => {
  it.each([
    ['learn', 'Learn about XC90 Recharge plug-in hybrid'],
    ['shop', 'Shop XC90 Recharge plug-in hybrid'],
  ] as const)('titles the %s page of a car', (intent, title) => {
    expect(carPageMetadata(intent, 'xc90-recharge')).toEqual({ title });
  });

  it.each([
    ['an unknown id', 'xc100-recharge'],
    ['an id given twice', ['xc90-recharge', 'xc60-recharge']],
    ['no id', undefined],
  ])('titles the page of %s "Car not found"', (_name, id) => {
    expect(carPageMetadata('learn', id)).toEqual({ title: 'Car not found' });
  });
});
