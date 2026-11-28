import { QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, renderRouter, screen } from 'expo-router/testing-library';
import type { PropsWithChildren } from 'react';
import { AccessibilityInfo } from 'react-native';

import { createQueryClient } from '@/config/queryClient';

import shippedCars from '../../../../../public/api/cars.json';
import { fetchCars } from '../../api/fetchCars';
import { CarsLoadError } from '../../api/loadError';
import type { Car } from '../../types';
import { CarPage } from '../CarPage';

jest.mock('../../api/fetchCars');
jest.mock('@/lib/logError');
jest.mock('@/components/ui/announce');

const mockedFetchCars = jest.mocked(fetchCars);
// The shipped file holds valid cars, as the shipped data test checks.
const cars = shippedCars as Car[];

function openPage(url: string) {
  return renderRouter('./src/app', { initialUrl: url });
}

beforeEach(() => {
  jest.clearAllMocks();
  mockedFetchCars.mockResolvedValue(cars);
});

describe('the car pages', () => {
  it('show a named progress indicator while the car loads', async () => {
    mockedFetchCars.mockReturnValue(new Promise<Car[]>(() => {}));
    await openPage('/learn/xc90-recharge');

    expect(screen.getByRole('progressbar', { name: 'Loading the car' })).toBeOnTheScreen();
  });

  it('show the learn page of the car, with the way back to all cars', async () => {
    await openPage('/learn/xc90-recharge');

    expect(
      await screen.findByRole('heading', { name: 'Learn about XC90 Recharge plug-in hybrid' }),
    ).toBeOnTheScreen();
    expect(
      screen.getByText('Everything about the XC90 Recharge plug-in hybrid will be here.'),
    ).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Back to all cars' })).toBeOnTheScreen();
  });

  it('show the shop page of the car', async () => {
    await openPage('/shop/xc40-bev');

    expect(
      await screen.findByRole('heading', { name: 'Shop XC40 Recharge pure electric' }),
    ).toBeOnTheScreen();
    expect(
      screen.getByText('You will be able to buy the XC40 Recharge pure electric here.'),
    ).toBeOnTheScreen();
  });

  it('say "Car not found" for an unknown car, with the way back', async () => {
    await openPage('/learn/xc100-recharge');

    expect(await screen.findByRole('heading', { name: 'Car not found' })).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Back to all cars' })).toBeOnTheScreen();
  });

  it('take the car from the path, whatever id the query string adds', async () => {
    await openPage('/learn/xc90-recharge?id=xc60-recharge&id=s60-recharge');

    expect(
      await screen.findByRole('heading', { name: 'Learn about XC90 Recharge plug-in hybrid' }),
    ).toBeOnTheScreen();
  });

  it('say "Car not found" when the id parameter is a list', async () => {
    const client = createQueryClient({ retryDelay: 0 });
    function Providers({ children }: PropsWithChildren) {
      return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
    }

    await renderRouter(
      { index: () => <CarPage intent="learn" id={['xc90-recharge', 'xc60-recharge']} /> },
      { wrapper: Providers },
    );

    expect(await screen.findByRole('heading', { name: 'Car not found' })).toBeOnTheScreen();
  });

  it.each([
    ['a timeout', new CarsLoadError('timeout', 'Too slow'), 'Check your connection and try again.'],
    [
      'an HTTP error',
      new CarsLoadError('http', 'HTTP 404', { status: 404 }),
      'The car data is not available right now. Try again later.',
    ],
  ])('explain %s and what to do next', async (_name, error, hint) => {
    mockedFetchCars.mockRejectedValue(error);
    await openPage('/learn/xc90-recharge');

    expect(
      await screen.findByRole('heading', { name: 'This car could not be loaded' }),
    ).toBeOnTheScreen();
    expect(screen.getByText(hint)).toBeOnTheScreen();
  });

  it('move the focus to the heading when Try again brings the car', async () => {
    const sendAccessibilityEvent = jest
      .spyOn(AccessibilityInfo, 'sendAccessibilityEvent')
      .mockImplementation(() => {});
    mockedFetchCars.mockRejectedValueOnce(new CarsLoadError('http', 'HTTP 404', { status: 404 }));
    await openPage('/learn/xc90-recharge');

    await fireEvent.press(await screen.findByRole('button', { name: 'Try again' }));

    expect(
      await screen.findByRole('heading', { name: 'Learn about XC90 Recharge plug-in hybrid' }),
    ).toBeOnTheScreen();
    expect(sendAccessibilityEvent).toHaveBeenCalledWith(expect.anything(), 'focus');
  });
});
