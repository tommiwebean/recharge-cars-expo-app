import cars from '../../../../../public/api/cars.json';
import { parseCars } from '../parseCars';

describe('the shipped car data', () => {
  it('has eight cars and nothing to skip', () => {
    const { cars: parsed, skipped } = parseCars(cars);

    expect(skipped).toEqual([]);
    expect(parsed).toHaveLength(8);
  });
});
