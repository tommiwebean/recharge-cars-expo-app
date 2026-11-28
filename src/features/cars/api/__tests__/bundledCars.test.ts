import cars from '../../../../../public/api/cars.json';
import { getBundledCarsJson } from '../bundledCars';

describe('the bundled car data', () => {
  it('is the file the web app fetches from /api/cars.json', () => {
    expect(getBundledCarsJson()).toBe(cars);
  });
});
