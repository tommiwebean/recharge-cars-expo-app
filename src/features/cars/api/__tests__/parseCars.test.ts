import { parseCars } from '../parseCars';

const validCar = {
  id: 'xc90-recharge',
  modelName: 'XC90 Recharge',
  bodyType: 'suv',
  modelType: 'plug-in hybrid',
  imageUrl: '/images/xc90_recharge.jpg',
};

/** The error a call throws; fails the test when the call does not throw. */
function errorThrownBy(call: () => unknown): unknown {
  try {
    call();
  } catch (error) {
    return error;
  }
  throw new Error('Expected the call to throw');
}

describe('parseCars', () => {
  it('keeps valid cars with only the five known fields', () => {
    const { cars, skipped } = parseCars([{ ...validCar, price: 75000 }]);

    expect(cars).toEqual([validCar]);
    expect(skipped).toEqual([]);
  });

  it('returns no cars and skips nothing for an empty list', () => {
    expect(parseCars([])).toEqual({ cars: [], skipped: [] });
  });

  it.each([
    ['an entry that is not an object', 'xc90-recharge', 'not an object'],
    ['a missing id', { ...validCar, id: undefined }, 'missing or empty id'],
    ['a blank id', { ...validCar, id: '  ' }, 'missing or empty id'],
    [
      'an id that is not a slug',
      { ...validCar, id: 'XC90 Recharge' },
      'id "XC90 Recharge" is not a slug',
    ],
    ['a missing model name', { ...validCar, modelName: undefined }, 'missing or empty modelName'],
    ['an unknown body type', { ...validCar, bodyType: 'van' }, 'unknown bodyType "van"'],
    ['an unknown model type', { ...validCar, modelType: 'diesel' }, 'unknown modelType "diesel"'],
    ['an empty image URL', { ...validCar, imageUrl: '' }, 'missing or empty imageUrl'],
  ])('skips %s and says why', (_name, entry, reason) => {
    const { cars, skipped } = parseCars([validCar, entry]);

    expect(cars).toEqual([validCar]);
    expect(skipped).toEqual([{ index: 1, reason }]);
  });

  it('skips a car whose id is already taken', () => {
    const { cars, skipped } = parseCars([validCar, { ...validCar, modelName: 'XC90 copy' }]);

    expect(cars).toEqual([validCar]);
    expect(skipped).toEqual([{ index: 1, reason: 'duplicate id "xc90-recharge"' }]);
  });

  it('rejects data that is not a list as invalid data', () => {
    expect(errorThrownBy(() => parseCars({ cars: [validCar] }))).toMatchObject({
      name: 'CarsLoadError',
      kind: 'invalid-data',
      message: 'The car data is not a list',
    });
  });

  it('rejects a list without a single valid car, naming each reason', () => {
    expect(errorThrownBy(() => parseCars([{ ...validCar, bodyType: 'van' }, 42]))).toMatchObject({
      name: 'CarsLoadError',
      kind: 'invalid-data',
      message: 'No valid car among 2 entries: #0 unknown bodyType "van"; #1 not an object',
    });
  });
});
