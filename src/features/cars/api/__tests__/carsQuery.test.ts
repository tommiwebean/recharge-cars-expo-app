import { createQueryClient } from '@/config/queryClient';

import type { Car } from '../../types';
import { carsQuery } from '../carsQuery';
import { fetchCars } from '../fetchCars';
import { CarsLoadError } from '../loadError';

jest.mock('../fetchCars');
jest.mock('@/lib/logError');

const mockedFetchCars = jest.mocked(fetchCars);
const car: Car = {
  id: 'xc90-recharge',
  modelName: 'XC90 Recharge',
  bodyType: 'suv',
  modelType: 'plug-in hybrid',
  imageUrl: '/images/xc90_recharge.jpg',
};

function fetchWithoutRetryDelay() {
  return createQueryClient({ retryDelay: 0 }).fetchQuery(carsQuery);
}

beforeEach(() => {
  jest.clearAllMocks();
});

describe('carsQuery', () => {
  it("loads the cars with the query's cancellation signal", async () => {
    mockedFetchCars.mockResolvedValue([car]);

    await expect(fetchWithoutRetryDelay()).resolves.toEqual([car]);
    expect(mockedFetchCars).toHaveBeenCalledWith({ signal: expect.any(AbortSignal) });
  });

  it('tries again after a network failure', async () => {
    mockedFetchCars
      .mockRejectedValueOnce(new CarsLoadError('network', 'Loading the cars failed'))
      .mockResolvedValueOnce([car]);

    await expect(fetchWithoutRetryDelay()).resolves.toEqual([car]);
    expect(mockedFetchCars).toHaveBeenCalledTimes(2);
  });

  it('gives up after one retry', async () => {
    mockedFetchCars.mockRejectedValue(new CarsLoadError('network', 'Loading the cars failed'));

    await expect(fetchWithoutRetryDelay()).rejects.toMatchObject({ kind: 'network' });
    expect(mockedFetchCars).toHaveBeenCalledTimes(2);
  });

  it('does not try again after invalid data', async () => {
    mockedFetchCars.mockRejectedValue(new CarsLoadError('invalid-data', 'Not a list'));

    await expect(fetchWithoutRetryDelay()).rejects.toMatchObject({ kind: 'invalid-data' });
    expect(mockedFetchCars).toHaveBeenCalledTimes(1);
  });
});
